//! MCP client: connects to stdio JSON-RPC servers or streamable-HTTP servers
//! from a config file, performs the initialize handshake, discovers paginated
//! tools/resources/prompts, and routes tool, resource, and prompt requests.

use anyhow::{Context, Result, anyhow, bail};
use serde_json::{Value, json};
use std::collections::HashMap;
use std::path::Path;
use std::process::Stdio;
use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Duration;
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::process::{Child, ChildStdin, Command};
use tokio::sync::{Mutex, oneshot};

/// Newest MCP protocol revision this client can negotiate.
pub(crate) const LATEST_MCP_PROTOCOL_VERSION: &str = "2025-11-25";

#[derive(Debug, Clone)]
pub struct McpTool {
    /// Exposed name (`<server>__<tool>`), safe for LLM tool schemas.
    pub name: String,
    pub description: String,
    pub input_schema: Value,
}

#[derive(Debug, Clone)]
struct IndexedResource {
    server_idx: usize,
    server: String,
    uri: String,
    raw: Value,
}

#[derive(Debug, Clone)]
struct IndexedPrompt {
    server_idx: usize,
    server: String,
    name: String,
    raw: Value,
}

struct Pending {
    map: Mutex<HashMap<u64, oneshot::Sender<Value>>>,
}

struct Server {
    name: String,
    transport: Transport,
}

enum Transport {
    Stdio(StdioTransport),
    Http(HttpTransport),
}

struct StdioTransport {
    stdin: Mutex<ChildStdin>,
    pending: Arc<Pending>,
    _child: Child,
}

struct HttpTransport {
    client: reqwest::Client,
    url: String,
    headers: HashMap<String, String>,
    session_id: Mutex<Option<String>>,
    protocol_version: Mutex<Option<String>>,
}

pub struct McpManager {
    servers: Vec<Server>,
    resource_servers: Vec<usize>,
    resources: Vec<IndexedResource>,
    resource_templates: Vec<IndexedResource>,
    prompt_servers: Vec<usize>,
    prompts: Vec<IndexedPrompt>,
    /// Sink feeding server->client notifications
    /// (server name, raw JSON-RPC message) to `notify_rx`.
    /// Keeps the notification channel alive for spawned readers.
    _notify_tx: tokio::sync::mpsc::UnboundedSender<(String, Value)>,
    notify_rx: std::sync::Mutex<Option<tokio::sync::mpsc::UnboundedReceiver<(String, Value)>>>,
    /// exposed name -> (server index, original tool name)
    routes: HashMap<String, (usize, String)>,
    pub tools: Vec<McpTool>,
}

#[derive(serde::Deserialize)]
struct ServerConfig {
    /// Stdio server command. Mutually exclusive with `url`.
    #[serde(default)]
    command: Option<String>,
    /// Streamable-HTTP MCP endpoint, usually ending in `/mcp`.
    /// Mutually exclusive with `command`.
    #[serde(default)]
    url: Option<String>,
    #[serde(default)]
    args: Vec<String>,
    #[serde(default)]
    env: HashMap<String, String>,
    #[serde(default)]
    cwd: Option<String>,
    /// Extra HTTP headers for streamable-HTTP servers.
    #[serde(default)]
    headers: HashMap<String, String>,
}

#[derive(serde::Deserialize)]
struct Config {
    #[serde(rename = "mcpServers")]
    mcp_servers: HashMap<String, ServerConfig>,
    /// Optional allowlist of exposed tool names (same pattern syntax as
    /// --allow: exact or trailing `*`). When present, only matches are kept.
    #[serde(rename = "enabledTools", default)]
    enabled_tools: Vec<String>,
    /// Optional denylist of exposed tool names.
    #[serde(rename = "disabledTools", default)]
    disabled_tools: Vec<String>,
}

impl McpManager {
    /// Load `{"mcpServers": {...}}` (standard MCP config shape) and connect.
    pub async fn connect(config_path: &Path) -> Result<Self> {
        let text = tokio::fs::read_to_string(config_path)
            .await
            .with_context(|| format!("cannot read {}", config_path.display()))?;
        let config: Config = serde_json::from_str(&text).context("invalid MCP config JSON")?;
        if config.mcp_servers.is_empty() {
            bail!("no mcpServers defined in {}", config_path.display());
        }

        let mut servers = Vec::new();
        let mut entries: Vec<(McpTool, (usize, String))> = Vec::new();
        let mut resource_servers = Vec::new();
        let mut resources = Vec::new();
        let mut resource_templates = Vec::new();
        let mut prompt_servers = Vec::new();
        let mut prompts = Vec::new();
        let (notify_tx, notify_rx) = tokio::sync::mpsc::unbounded_channel();

        for (name, cfg) in &config.mcp_servers {
            let server = spawn_server(name, cfg, notify_tx.clone()).await?;
            let idx = servers.len();

            // initialize handshake
            let init = server
                .request(
                    "initialize",
                    json!({
                        "protocolVersion": LATEST_MCP_PROTOCOL_VERSION,
                        "capabilities": {},
                        "clientInfo": {"name": "harness", "version": env!("CARGO_PKG_VERSION")}
                    }),
                )
                .await?;
            let capabilities = init
                .get("capabilities")
                .cloned()
                .unwrap_or_else(|| json!({}));
            server
                .notify("notifications/initialized", json!({}))
                .await?;

            // tools/list (paginated). A spec-compliant server declares the
            // capability; absent capability means this server exposes no tools.
            let list = if capabilities.get("tools").is_some() {
                list_paginated(&server, "tools/list", "tools").await?
            } else {
                Vec::new()
            };
            let count = list.len();
            for tool in &list {
                let tool_name = tool
                    .get("name")
                    .and_then(Value::as_str)
                    .unwrap_or("")
                    .to_string();
                if tool_name.is_empty() {
                    continue;
                }
                let exposed = format!("{name}__{tool_name}");
                let mt = McpTool {
                    name: exposed.clone(),
                    description: tool
                        .get("description")
                        .and_then(Value::as_str)
                        .unwrap_or("")
                        .to_string(),
                    input_schema: tool
                        .get("inputSchema")
                        .cloned()
                        .unwrap_or_else(|| json!({"type": "object", "properties": {}})),
                };
                entries.push((mt, (idx, tool_name)));
            }

            let mut resource_count = 0usize;
            if capabilities.get("resources").is_some() {
                resource_servers.push(idx);
                match list_paginated(&server, "resources/list", "resources").await {
                    Ok(items) => {
                        resource_count += items.len();
                        resources.extend(index_resources(idx, name, &items));
                    }
                    Err(e) => eprintln!("[harness] {name}: resources/list failed: {e}"),
                }
                match list_paginated(&server, "resources/templates/list", "resourceTemplates").await
                {
                    Ok(items) => {
                        resource_templates.extend(index_resources(idx, name, &items));
                    }
                    Err(e) => {
                        eprintln!("[harness] {name}: resources/templates/list failed: {e}")
                    }
                }
            }

            let mut prompt_count = 0usize;
            if capabilities.get("prompts").is_some() {
                prompt_servers.push(idx);
                match list_paginated(&server, "prompts/list", "prompts").await {
                    Ok(items) => {
                        prompt_count += items.len();
                        prompts.extend(index_prompts(idx, name, &items));
                    }
                    Err(e) => eprintln!("[harness] {name}: prompts/list failed: {e}"),
                }
            }

            let mut summary = format!("{count} tool(s)");
            if resource_count > 0 {
                summary.push_str(&format!(", {resource_count} resource(s)"));
            }
            if prompt_count > 0 {
                summary.push_str(&format!(", {prompt_count} prompt(s)"));
            }
            eprintln!("[harness] {}: {}", name, summary);
            servers.push(server);
        }

        // Apply optional enabledTools/disabledTools filters.
        let visible = |name: &str| {
            (config.enabled_tools.is_empty()
                || crate::permissions::matches_any(&config.enabled_tools, name))
                && !crate::permissions::matches_any(&config.disabled_tools, name)
        };
        let mut routes = HashMap::new();
        let mut tools = Vec::new();
        for (tool, route) in entries {
            if visible(&tool.name) {
                routes.insert(tool.name.clone(), route);
                tools.push(tool);
            }
        }

        Ok(Self {
            servers,
            resource_servers,
            resources,
            resource_templates,
            prompt_servers,
            prompts,
            _notify_tx: notify_tx,
            notify_rx: std::sync::Mutex::new(Some(notify_rx)),
            routes,
            tools,
        })
    }

    /// Take the notification receiver (once). Yields
    /// `(server_name, jsonrpc_message)` for server notifications such as
    /// `notifications/message`. Currently produced by stdio servers.
    pub fn take_notifications(
        &self,
    ) -> Option<tokio::sync::mpsc::UnboundedReceiver<(String, Value)>> {
        self.notify_rx.lock().unwrap().take()
    }

    pub fn tools(&self) -> &[McpTool] {
        &self.tools
    }

    pub fn tool_schemas(&self) -> Vec<Value> {
        self.tools
            .iter()
            .map(|t| {
                json!({
                    "type": "function",
                    "function": {
                        "name": t.name,
                        "description": t.description,
                        "parameters": t.input_schema,
                    }
                })
            })
            .collect()
    }

    /// Call an MCP tool by its exposed (`server__tool`) name.
    /// Returns the text content of the first content item.
    pub async fn call(&self, exposed_name: &str, arguments: Value) -> Result<String> {
        let (idx, tool) = self
            .routes
            .get(exposed_name)
            .ok_or_else(|| anyhow!("unknown tool: {exposed_name}"))?;
        let result = self.servers[*idx]
            .request("tools/call", json!({"name": tool, "arguments": arguments}))
            .await?;
        extract_text(&result)
    }

    /// Whether any connected server declared MCP resources support.
    pub fn has_resources(&self) -> bool {
        !self.resource_servers.is_empty()
    }

    /// Whether any connected server declared MCP prompts support.
    pub fn has_prompts(&self) -> bool {
        !self.prompt_servers.is_empty()
    }

    /// Resource and resource-template metadata as JSON, annotated with the
    /// originating server name so the agent can disambiguate duplicates.
    pub fn resources_json(&self) -> Value {
        json!({
            "resources": self.resources.iter().map(resource_json).collect::<Vec<_>>(),
            "resourceTemplates": self.resource_templates.iter().map(resource_json).collect::<Vec<_>>(),
        })
    }

    /// Prompt metadata as JSON, annotated with the originating server name.
    pub fn prompts_json(&self) -> Value {
        json!({
            "prompts": self.prompts.iter().map(prompt_json).collect::<Vec<_>>(),
        })
    }

    /// Read an MCP resource. `server` is optional when the URI is listed by
    /// exactly one server or only one connected server supports resources.
    pub async fn read_resource(&self, uri: &str, server: Option<&str>) -> Result<String> {
        let idx = self.resolve_resource_server(uri, server)?;
        let result = self.servers[idx]
            .request("resources/read", json!({"uri": uri}))
            .await?;
        extract_resource_text(&result)
    }

    /// Render an MCP prompt. `server` is optional when the prompt name is
    /// listed by exactly one server or only one connected server supports prompts.
    pub async fn get_prompt(
        &self,
        name: &str,
        arguments: Value,
        server: Option<&str>,
    ) -> Result<String> {
        let idx = self.resolve_prompt_server(name, server)?;
        let result = self.servers[idx]
            .request("prompts/get", json!({"name": name, "arguments": arguments}))
            .await?;
        Ok(extract_prompt_text(&result))
    }

    fn resolve_resource_server(&self, uri: &str, server: Option<&str>) -> Result<usize> {
        if let Some(name) = server {
            return self
                .resource_servers
                .iter()
                .copied()
                .find(|idx| self.servers[*idx].name == name)
                .with_context(|| format!("no resource-capable MCP server named '{name}'"));
        }
        let mut listed: Vec<usize> = self
            .resources
            .iter()
            .filter(|resource| resource.uri == uri)
            .map(|resource| resource.server_idx)
            .collect();
        listed.sort_unstable();
        listed.dedup();
        match listed.as_slice() {
            [idx] => Ok(*idx),
            [] if self.resource_servers.len() == 1 => Ok(self.resource_servers[0]),
            [] if self.resource_servers.is_empty() => {
                bail!("no connected MCP server supports resources")
            }
            [] => bail!(
                "resource '{uri}' is not listed; pass 'server' to choose a resource-capable server"
            ),
            _ => bail!("resource '{uri}' is exposed by multiple servers; pass 'server'"),
        }
    }

    fn resolve_prompt_server(&self, name: &str, server: Option<&str>) -> Result<usize> {
        if let Some(server_name) = server {
            return self
                .prompt_servers
                .iter()
                .copied()
                .find(|idx| self.servers[*idx].name == server_name)
                .with_context(|| format!("no prompt-capable MCP server named '{server_name}'"));
        }
        let mut listed: Vec<usize> = self
            .prompts
            .iter()
            .filter(|prompt| prompt.name == name)
            .map(|prompt| prompt.server_idx)
            .collect();
        listed.sort_unstable();
        listed.dedup();
        match listed.as_slice() {
            [idx] => Ok(*idx),
            [] if self.prompt_servers.len() == 1 => Ok(self.prompt_servers[0]),
            [] if self.prompt_servers.is_empty() => {
                bail!("no connected MCP server supports prompts")
            }
            [] => bail!(
                "prompt '{name}' is not listed; pass 'server' to choose a prompt-capable server"
            ),
            _ => bail!("prompt '{name}' is exposed by multiple servers; pass 'server'"),
        }
    }
}

fn extract_text(result: &Value) -> Result<String> {
    if let Some(err) = result.get("isError").and_then(Value::as_bool) {
        if err {
            let text = result
                .get("content")
                .and_then(Value::as_array)
                .and_then(|c| c.first())
                .and_then(|c| c.get("text"))
                .and_then(Value::as_str)
                .unwrap_or("tool error");
            bail!("{text}");
        }
    }
    let content = result
        .get("content")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    let mut out = String::new();
    for item in content {
        let text = content_item_text(&item);
        if !text.is_empty() {
            if !out.is_empty() {
                out.push('\n');
            }
            out.push_str(&text);
        }
    }
    if out.is_empty() {
        Ok(serde_json::to_string(result).unwrap_or_default())
    } else {
        Ok(out)
    }
}

fn content_item_text(item: &Value) -> String {
    if let Some(text) = item.get("text").and_then(Value::as_str) {
        return text.to_string();
    }
    match item.get("type").and_then(Value::as_str) {
        Some("resource") => {
            let resource = item.get("resource").unwrap_or(&Value::Null);
            if let Some(text) = resource.get("text").and_then(Value::as_str) {
                return text.to_string();
            }
            let uri = resource.get("uri").and_then(Value::as_str).unwrap_or("");
            let mime = resource
                .get("mimeType")
                .and_then(Value::as_str)
                .unwrap_or("");
            format!("[embedded resource: {uri} ({mime})]")
        }
        Some("resource_link") => {
            let name = item
                .get("name")
                .and_then(Value::as_str)
                .unwrap_or("resource");
            let uri = item.get("uri").and_then(Value::as_str).unwrap_or("");
            format!("[resource link: {name} {uri}]")
        }
        Some(kind @ ("image" | "audio")) => {
            let mime = item.get("mimeType").and_then(Value::as_str).unwrap_or("");
            format!("[{kind} content: {mime}]")
        }
        _ => String::new(),
    }
}

/// Fetch all pages of a standard MCP `*/list` result. Servers omit
/// `nextCursor` on the last page. The page guard prevents a malformed server
/// from looping forever.
async fn list_paginated(server: &Server, method: &str, key: &str) -> Result<Vec<Value>> {
    let mut all = Vec::new();
    let mut cursor: Option<String> = None;
    for _page in 0..100 {
        let params = cursor
            .as_deref()
            .map(|c| json!({"cursor": c}))
            .unwrap_or_else(|| json!({}));
        let result = server.request(method, params).await?;
        if let Some(items) = result.get(key).and_then(Value::as_array) {
            all.extend(items.iter().cloned());
        }
        match result.get("nextCursor").and_then(Value::as_str) {
            Some(next) if !next.is_empty() => cursor = Some(next.to_string()),
            _ => return Ok(all),
        }
    }
    bail!("{method} exceeded 100 pages")
}

fn index_resources(idx: usize, server: &str, items: &[Value]) -> Vec<IndexedResource> {
    items
        .iter()
        .filter_map(|raw| {
            let uri = raw
                .get("uri")
                .or_else(|| raw.get("uriTemplate"))
                .and_then(Value::as_str)?
                .to_string();
            Some(IndexedResource {
                server_idx: idx,
                server: server.to_string(),
                uri,
                raw: raw.clone(),
            })
        })
        .collect()
}

fn index_prompts(idx: usize, server: &str, items: &[Value]) -> Vec<IndexedPrompt> {
    items
        .iter()
        .filter_map(|raw| {
            let name = raw.get("name").and_then(Value::as_str)?.to_string();
            Some(IndexedPrompt {
                server_idx: idx,
                server: server.to_string(),
                name,
                raw: raw.clone(),
            })
        })
        .collect()
}

fn with_server(raw: &Value, server: &str) -> Value {
    let mut value = raw.clone();
    if let Some(object) = value.as_object_mut() {
        object.insert("server".to_string(), json!(server));
    }
    value
}

fn resource_json(resource: &IndexedResource) -> Value {
    with_server(&resource.raw, &resource.server)
}

fn prompt_json(prompt: &IndexedPrompt) -> Value {
    with_server(&prompt.raw, &prompt.server)
}

fn extract_resource_text(result: &Value) -> Result<String> {
    use base64::Engine as _;

    let contents = result
        .get("contents")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    let mut out = String::new();
    for item in contents {
        let uri = item.get("uri").and_then(Value::as_str).unwrap_or("");
        let mime = item.get("mimeType").and_then(Value::as_str).unwrap_or("");
        let text = if let Some(text) = item.get("text").and_then(Value::as_str) {
            text.to_string()
        } else if let Some(blob) = item.get("blob").and_then(Value::as_str) {
            let textual = mime.starts_with("text/")
                || matches!(
                    mime,
                    "application/json" | "application/xml" | "application/yaml" | "image/svg+xml"
                );
            if textual {
                base64::engine::general_purpose::STANDARD
                    .decode(blob)
                    .map(|bytes| String::from_utf8_lossy(&bytes).into_owned())
                    .unwrap_or_else(|_| format!("[invalid base64 resource: {uri}]"))
            } else {
                format!(
                    "[binary resource: {uri} ({mime}, {} base64 chars)]",
                    blob.len()
                )
            }
        } else {
            serde_json::to_string(&item).unwrap_or_default()
        };
        if !out.is_empty() && !text.is_empty() {
            out.push('\n');
        }
        out.push_str(&text);
    }
    if out.is_empty() {
        Ok(serde_json::to_string(result).unwrap_or_default())
    } else {
        Ok(out)
    }
}

fn extract_prompt_text(result: &Value) -> String {
    let mut out = String::new();
    if let Some(description) = result.get("description").and_then(Value::as_str) {
        if !description.is_empty() {
            out.push_str(description);
            out.push_str("\n\n");
        }
    }
    let messages = result
        .get("messages")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    for message in messages {
        let role = message
            .get("role")
            .and_then(Value::as_str)
            .unwrap_or("user");
        let text = prompt_content_text(message.get("content").unwrap_or(&Value::Null));
        if text.is_empty() {
            continue;
        }
        out.push_str(&format!("{role}:\n{text}\n\n"));
    }
    let out = out.trim_end().to_string();
    if out.is_empty() {
        serde_json::to_string(result).unwrap_or_default()
    } else {
        out
    }
}

fn prompt_content_text(content: &Value) -> String {
    if let Some(text) = content.as_str() {
        return text.to_string();
    }
    if let Some(items) = content.as_array() {
        return items
            .iter()
            .map(prompt_content_text)
            .filter(|text| !text.is_empty())
            .collect::<Vec<_>>()
            .join("\n");
    }
    let text = content_item_text(content);
    if !text.is_empty() {
        return text;
    }
    if content.is_object() {
        serde_json::to_string(content).unwrap_or_default()
    } else {
        String::new()
    }
}

async fn spawn_server(
    name: &str,
    cfg: &ServerConfig,
    notify_tx: tokio::sync::mpsc::UnboundedSender<(String, Value)>,
) -> Result<Server> {
    let transport = match (cfg.command.as_deref(), cfg.url.as_deref()) {
        (Some(_), Some(_)) => {
            bail!("MCP server '{name}' cannot set both 'command' and 'url'")
        }
        (Some(command), None) => {
            Transport::Stdio(spawn_stdio(name, command, cfg, notify_tx).await?)
        }
        (None, Some(url)) => Transport::Http(HttpTransport::new(name, url, cfg)?),
        (None, None) => {
            bail!("MCP server '{name}' needs either 'command' (stdio) or 'url' (HTTP)")
        }
    };
    Ok(Server {
        name: name.to_string(),
        transport,
    })
}

async fn spawn_stdio(
    name: &str,
    program: &str,
    cfg: &ServerConfig,
    notify_tx: tokio::sync::mpsc::UnboundedSender<(String, Value)>,
) -> Result<StdioTransport> {
    if program.trim().is_empty() {
        bail!("MCP server '{name}' has an empty command");
    }
    let mut command = Command::new(program);
    command
        .args(&cfg.args)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit())
        .envs(&cfg.env)
        .kill_on_drop(true);
    if let Some(cwd) = &cfg.cwd {
        command.current_dir(cwd);
    }
    let mut child = command
        .spawn()
        .with_context(|| format!("failed to spawn MCP server '{name}': {program}"))?;
    let stdin = child.stdin.take().context("no stdin")?;
    let stdout = child.stdout.take().context("no stdout")?;

    let pending = Arc::new(Pending {
        map: Mutex::new(HashMap::new()),
    });

    // reader task: route responses to pending requests, forward
    // notifications (messages without an id) to the notify channel
    {
        let pending = Arc::clone(&pending);
        let server_name = name.to_string();
        tokio::spawn(async move {
            let mut lines = BufReader::new(stdout).lines();
            while let Ok(Some(line)) = lines.next_line().await {
                let Ok(msg) = serde_json::from_str::<Value>(&line) else {
                    continue;
                };
                if msg.get("id").is_none() {
                    let _ = notify_tx.send((server_name.clone(), msg));
                    continue;
                }
                let Some(id) = msg.get("id").and_then(Value::as_u64) else {
                    continue;
                };
                if let Some(tx) = pending.map.lock().await.remove(&id) {
                    let _ = tx.send(msg);
                }
            }
        });
    }

    Ok(StdioTransport {
        stdin: Mutex::new(stdin),
        pending,
        _child: child,
    })
}

impl Server {
    async fn request(&self, method: &str, params: Value) -> Result<Value> {
        let id = NEXT_ID.fetch_add(1, Ordering::SeqCst);
        let msg = json!({
            "jsonrpc": "2.0",
            "id": id,
            "method": method,
            "params": params,
        });
        match &self.transport {
            Transport::Stdio(transport) => transport.request(&self.name, id, &msg).await,
            Transport::Http(transport) => transport.request(&self.name, method, &msg).await,
        }
    }

    async fn notify(&self, method: &str, params: Value) -> Result<()> {
        let msg = json!({"jsonrpc": "2.0", "method": method, "params": params});
        match &self.transport {
            Transport::Stdio(transport) => transport.notify(&msg).await,
            Transport::Http(transport) => transport.notify(&self.name, &msg).await,
        }
    }
}

impl StdioTransport {
    async fn request(&self, server_name: &str, id: u64, msg: &Value) -> Result<Value> {
        let (tx, rx) = oneshot::channel();
        self.pending.map.lock().await.insert(id, tx);

        let mut line = serde_json::to_string(msg)?;
        line.push('\n');
        let write_result = {
            let mut stdin = self.stdin.lock().await;
            match stdin.write_all(line.as_bytes()).await {
                Ok(()) => stdin.flush().await,
                Err(e) => Err(e),
            }
        };
        if let Err(e) = write_result {
            self.pending.map.lock().await.remove(&id);
            return Err(e).context("failed to write MCP request");
        }

        let response = match tokio::time::timeout(Duration::from_secs(600), rx).await {
            Ok(Ok(response)) => response,
            Ok(Err(_)) => {
                self.pending.map.lock().await.remove(&id);
                bail!("MCP server '{server_name}' closed")
            }
            Err(_) => {
                self.pending.map.lock().await.remove(&id);
                bail!("MCP request timed out")
            }
        };
        rpc_result(server_name, response)
    }

    async fn notify(&self, msg: &Value) -> Result<()> {
        let mut line = serde_json::to_string(msg)?;
        line.push('\n');
        let mut stdin = self.stdin.lock().await;
        stdin.write_all(line.as_bytes()).await?;
        stdin.flush().await?;
        Ok(())
    }
}

impl HttpTransport {
    fn new(server_name: &str, url: &str, cfg: &ServerConfig) -> Result<Self> {
        if !(url.starts_with("http://") || url.starts_with("https://")) {
            bail!("MCP server '{server_name}' url must start with http:// or https://");
        }
        let timeout_secs = std::env::var("MCP_HTTP_TIMEOUT_SECS")
            .ok()
            .and_then(|v| v.parse().ok())
            .unwrap_or(600);
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(timeout_secs))
            .build()
            .context("failed to build MCP HTTP client")?;
        let mut headers = HashMap::new();
        for (name, value) in &cfg.headers {
            headers.insert(name.clone(), expand_header_value(server_name, name, value)?);
        }
        Ok(Self {
            client,
            url: url.to_string(),
            headers,
            session_id: Mutex::new(None),
            protocol_version: Mutex::new(None),
        })
    }

    async fn send(&self, server_name: &str, msg: &Value) -> Result<reqwest::Response> {
        let mut request = self
            .client
            .post(&self.url)
            .header("accept", "application/json, text/event-stream")
            .header("content-type", "application/json")
            .json(msg);
        for (name, value) in &self.headers {
            request = request.header(name.as_str(), value.as_str());
        }
        if let Some(session_id) = self.session_id.lock().await.as_deref() {
            request = request.header("mcp-session-id", session_id);
        }
        if let Some(version) = self.protocol_version.lock().await.as_deref() {
            request = request.header("mcp-protocol-version", version);
        }
        request
            .send()
            .await
            .with_context(|| format!("MCP HTTP request to '{server_name}' failed"))
    }

    async fn request(&self, server_name: &str, method: &str, msg: &Value) -> Result<Value> {
        let response = self.send(server_name, msg).await?;
        if let Some(session_id) = response
            .headers()
            .get("mcp-session-id")
            .and_then(|v| v.to_str().ok())
        {
            *self.session_id.lock().await = Some(session_id.to_string());
        }
        let status = response.status();
        let content_type = response
            .headers()
            .get(reqwest::header::CONTENT_TYPE)
            .and_then(|v| v.to_str().ok())
            .unwrap_or("")
            .to_string();
        if status == reqwest::StatusCode::ACCEPTED {
            bail!("MCP server '{server_name}' returned 202 for a request");
        }
        if !status.is_success() {
            let body = response
                .bytes()
                .await
                .context("failed to read MCP HTTP error response")?;
            let text = String::from_utf8_lossy(&body);
            bail!(
                "MCP HTTP error from '{server_name}' ({status}): {}",
                &text[..text.len().min(500)]
            );
        }
        let expected_id = msg.get("id").and_then(Value::as_u64).unwrap_or(0);
        let payload = if content_type.contains("text/event-stream") {
            read_sse_response(response, server_name, expected_id).await?
        } else {
            let body = response
                .bytes()
                .await
                .context("failed to read MCP HTTP response")?;
            parse_http_message(&body, &content_type, expected_id)
                .with_context(|| format!("invalid MCP HTTP response from '{server_name}'"))?
        };
        let result = rpc_result(server_name, payload)?;
        if method == "initialize" {
            if let Some(version) = result.get("protocolVersion").and_then(Value::as_str) {
                *self.protocol_version.lock().await = Some(version.to_string());
            }
        }
        Ok(result)
    }

    async fn notify(&self, server_name: &str, msg: &Value) -> Result<()> {
        let response = self.send(server_name, msg).await?;
        if let Some(session_id) = response
            .headers()
            .get("mcp-session-id")
            .and_then(|v| v.to_str().ok())
        {
            *self.session_id.lock().await = Some(session_id.to_string());
        }
        let status = response.status();
        if status.is_success() || status == reqwest::StatusCode::ACCEPTED {
            return Ok(());
        }
        let text = response.text().await.unwrap_or_default();
        bail!(
            "MCP HTTP notification error from '{server_name}' ({status}): {}",
            &text[..text.len().min(500)]
        );
    }
}

/// Expand `${VAR}` references in configured header values. Missing variables
/// are errors so an authorization header is never sent silently incomplete.
fn expand_header_value(server_name: &str, header: &str, value: &str) -> Result<String> {
    let mut out = String::new();
    let mut rest = value;
    while let Some(start) = rest.find("${") {
        out.push_str(&rest[..start]);
        let after = &rest[start + 2..];
        let Some(end) = after.find('}') else {
            bail!("MCP server '{server_name}' header '{header}' has an unclosed ${{...}}");
        };
        let name = &after[..end];
        if name.is_empty() {
            bail!("MCP server '{server_name}' header '{header}' has an empty ${{}}");
        }
        let value = std::env::var(name).with_context(|| {
            format!(
                "MCP server '{server_name}' header '{header}' references missing env var {name}"
            )
        })?;
        out.push_str(&value);
        rest = &after[end + 1..];
    }
    out.push_str(rest);
    Ok(out)
}

fn rpc_result(server_name: &str, response: Value) -> Result<Value> {
    if let Some(err) = response.get("error") {
        bail!(
            "MCP error from '{}': {}",
            server_name,
            err.get("message").and_then(Value::as_str).unwrap_or("?")
        );
    }
    Ok(response.get("result").cloned().unwrap_or(Value::Null))
}

/// Parse a streamable-HTTP response body. Servers may answer a JSON-RPC POST
/// either as one JSON document or as an SSE stream containing JSON-RPC events.
fn parse_http_message(body: &[u8], content_type: &str, expected_id: u64) -> Result<Value> {
    let text = std::str::from_utf8(body).context("MCP HTTP response was not UTF-8")?;
    let trimmed = text.trim_start();
    if content_type.contains("text/event-stream")
        || trimmed.starts_with("event:")
        || trimmed.starts_with("data:")
    {
        for block in sse_data_blocks(text) {
            if let Some(value) = json_response_for_id(&block, expected_id) {
                return Ok(value);
            }
        }
        bail!("SSE stream contained no JSON-RPC response for id {expected_id}");
    }
    let value: Value = serde_json::from_str(text).context("invalid JSON-RPC response")?;
    if value.get("id").and_then(Value::as_u64) != Some(expected_id) {
        bail!("JSON-RPC response id did not match request id {expected_id}");
    }
    Ok(value)
}

/// Read an SSE response incrementally and finish as soon as the matching
/// JSON-RPC response arrives. This is important for streamable-HTTP servers
/// that keep the event stream open after sending the response.
async fn read_sse_response(
    response: reqwest::Response,
    server_name: &str,
    expected_id: u64,
) -> Result<Value> {
    use futures::StreamExt;

    const MAX_SSE_BUFFER: usize = 8 * 1024 * 1024;
    let mut stream = response.bytes_stream();
    let mut buf = Vec::new();
    while let Some(chunk) = stream.next().await {
        let chunk = chunk.context("failed to read MCP SSE response")?;
        buf.extend_from_slice(&chunk);
        if buf.len() > MAX_SSE_BUFFER {
            bail!("MCP SSE response from '{server_name}' exceeded 8 MiB");
        }
        while let Some(event) = pop_sse_event(&mut buf) {
            let event = std::str::from_utf8(&event).context("MCP SSE event was not UTF-8")?;
            if let Some(data) = sse_event_data(event) {
                if let Some(value) = json_response_for_id(&data, expected_id) {
                    return Ok(value);
                }
            }
        }
    }
    if !buf.is_empty() {
        let event = std::str::from_utf8(&buf).context("MCP SSE event was not UTF-8")?;
        if let Some(data) = sse_event_data(event) {
            if let Some(value) = json_response_for_id(&data, expected_id) {
                return Ok(value);
            }
        }
    }
    bail!("MCP SSE stream from '{server_name}' closed before response id {expected_id}")
}

fn pop_sse_event(buf: &mut Vec<u8>) -> Option<Vec<u8>> {
    fn find(haystack: &[u8], needle: &[u8]) -> Option<usize> {
        haystack.windows(needle.len()).position(|w| w == needle)
    }
    let lf = find(buf, b"\n\n").map(|pos| (pos, pos + 2));
    let crlf = find(buf, b"\r\n\r\n").map(|pos| (pos, pos + 4));
    let end = match (lf, crlf) {
        (Some((a_pos, a_end)), Some((b_pos, b_end))) => {
            if a_pos <= b_pos {
                a_end
            } else {
                b_end
            }
        }
        (Some((_, end)), None) | (None, Some((_, end))) => end,
        (None, None) => return None,
    };
    Some(buf.drain(..end).collect())
}

fn sse_event_data(event: &str) -> Option<String> {
    let mut data = String::new();
    for line in event.lines() {
        let line = line.strip_suffix('\r').unwrap_or(line);
        if let Some(rest) = line.strip_prefix("data:") {
            if !data.is_empty() {
                data.push('\n');
            }
            data.push_str(rest.strip_prefix(' ').unwrap_or(rest));
        }
    }
    (!data.is_empty()).then_some(data)
}

fn json_response_for_id(data: &str, expected_id: u64) -> Option<Value> {
    let value = serde_json::from_str::<Value>(data).ok()?;
    if value.get("id").and_then(Value::as_u64) != Some(expected_id) {
        return None;
    }
    (value.get("result").is_some() || value.get("error").is_some()).then_some(value)
}

fn sse_data_blocks(text: &str) -> Vec<String> {
    let normalized = text.replace("\r\n", "\n");
    normalized
        .split("\n\n")
        .filter_map(sse_event_data)
        .collect()
}

static NEXT_ID: AtomicU64 = AtomicU64::new(1);

#[cfg(test)]
mod tests {
    use super::*;
    use tokio::io::AsyncReadExt;

    #[test]
    fn parses_json_http_response() {
        let body = br#"{"jsonrpc":"2.0","id":1,"result":{"ok":true}}"#;
        let value = parse_http_message(body, "application/json", 1).unwrap();
        assert_eq!(value["result"]["ok"], true);
    }

    #[test]
    fn parses_sse_http_response() {
        let body = concat!(
            "event: message\n",
            "data: {\"jsonrpc\":\"2.0\",\"id\":1,\"result\":{\"ok\":true}}\n\n"
        );
        let value = parse_http_message(body.as_bytes(), "text/event-stream", 1).unwrap();
        assert_eq!(value["result"]["ok"], true);
    }

    #[test]
    fn parses_multiline_sse_data() {
        let body = concat!(
            "data: {\"jsonrpc\":\"2.0\",\n",
            "data: \"id\":1,\"error\":{\"code\":-1,\"message\":\"bad\"}}\n\n"
        );
        let value = parse_http_message(body.as_bytes(), "text/event-stream", 1).unwrap();
        assert_eq!(value["error"]["message"], "bad");
    }

    #[test]
    fn expands_env_vars_in_header_values() {
        let value = expand_header_value("remote", "x-test", "prefix-${PATH}").unwrap();
        assert!(value.starts_with("prefix-"));
        assert!(!value.contains("${PATH}"));
    }

    #[test]
    fn missing_env_var_in_header_value_errors() {
        assert!(
            expand_header_value("remote", "authorization", "Bearer ${HARNESS_TEST_MISSING}")
                .is_err()
        );
    }

    #[test]
    fn ignores_sse_events_for_other_request_ids() {
        let body = concat!(
            "data: {\"jsonrpc\":\"2.0\",\"id\":99,\"result\":{\"wrong\":true}}\n\n",
            "data: {\"jsonrpc\":\"2.0\",\"id\":1,\"result\":{\"ok\":true}}\n\n"
        );
        let value = parse_http_message(body.as_bytes(), "text/event-stream", 1).unwrap();
        assert_eq!(value["result"]["ok"], true);
    }

    #[test]
    fn rejects_mismatched_json_response_id() {
        let body = br#"{"jsonrpc":"2.0","id":99,"result":{"ok":true}}"#;
        assert!(parse_http_message(body, "application/json", 1).is_err());
    }

    #[test]
    fn pops_lf_and_crlf_sse_events() {
        let mut buf = b"data: one\n\ndata: two\r\n\r\nrest".to_vec();
        assert_eq!(pop_sse_event(&mut buf).unwrap(), b"data: one\n\n");
        assert_eq!(pop_sse_event(&mut buf).unwrap(), b"data: two\r\n\r\n");
        assert_eq!(buf, b"rest");
    }

    async fn read_http_request(stream: &mut tokio::net::TcpStream) -> (Value, String) {
        let mut buf = Vec::new();
        let header_end = loop {
            let mut chunk = [0u8; 4096];
            let n = stream.read(&mut chunk).await.unwrap();
            assert!(n > 0, "connection closed before headers");
            buf.extend_from_slice(&chunk[..n]);
            if let Some(pos) = buf.windows(4).position(|w| w == b"\r\n\r\n") {
                break pos + 4;
            }
        };
        let head = String::from_utf8_lossy(&buf[..header_end]).to_string();
        let content_length: usize = head
            .lines()
            .find_map(|line| {
                line.to_ascii_lowercase()
                    .strip_prefix("content-length:")
                    .and_then(|v| v.trim().parse().ok())
            })
            .unwrap_or(0);
        while buf.len() < header_end + content_length {
            let mut chunk = [0u8; 4096];
            let n = stream.read(&mut chunk).await.unwrap();
            if n == 0 {
                break;
            }
            buf.extend_from_slice(&chunk[..n]);
        }
        let body = serde_json::from_slice(&buf[header_end..header_end + content_length]).unwrap();
        (body, head)
    }

    async fn write_http_response(
        stream: &mut tokio::net::TcpStream,
        status: u16,
        content_type: &str,
        body: &[u8],
        session: bool,
    ) {
        let reason = match status {
            200 => "OK",
            202 => "Accepted",
            _ => "Error",
        };
        let session_header = if session {
            "mcp-session-id: test-session\r\n"
        } else {
            ""
        };
        let head = format!(
            "HTTP/1.1 {status} {reason}\r\ncontent-type: {content_type}\r\ncontent-length: {}\r\n{session_header}connection: close\r\n\r\n",
            body.len()
        );
        stream.write_all(head.as_bytes()).await.unwrap();
        stream.write_all(body).await.unwrap();
    }

    #[tokio::test]
    async fn connects_and_calls_streamable_http_server() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let server = tokio::spawn(async move {
            for _ in 0..4 {
                let (mut stream, _) = listener.accept().await.unwrap();
                let (request, headers) = read_http_request(&mut stream).await;
                let method = request["method"].as_str().unwrap_or("").to_string();
                assert!(headers.contains("accept: application/json, text/event-stream"));
                assert!(headers.contains("authorization: Bearer test-token"));
                let id = request.get("id").cloned().unwrap_or(Value::Null);
                match method.as_str() {
                    "initialize" => {
                        assert_eq!(
                            request["params"]["protocolVersion"],
                            LATEST_MCP_PROTOCOL_VERSION
                        );
                        let body = json!({
                            "jsonrpc": "2.0",
                            "id": id,
                            "result": {
                                "protocolVersion": "2024-11-05",
                                "capabilities": {"tools": {}},
                                "serverInfo": {"name": "mock", "version": "0"}
                            }
                        });
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            true,
                        )
                        .await;
                    }
                    "notifications/initialized" => {
                        write_http_response(&mut stream, 202, "application/json", b"", false).await;
                    }
                    "tools/list" => {
                        assert!(headers.contains("mcp-session-id: test-session"));
                        assert!(headers.contains("mcp-protocol-version: 2024-11-05"));
                        let sse = format!(
                            "event: message\ndata: {}\n\n",
                            json!({
                                "jsonrpc": "2.0",
                                "id": id,
                                "result": {"tools": [{
                                    "name": "echo",
                                    "description": "Echo input",
                                    "inputSchema": {"type": "object", "properties": {"text": {"type": "string"}}}
                                }]}
                            })
                        );
                        write_http_response(
                            &mut stream,
                            200,
                            "text/event-stream",
                            sse.as_bytes(),
                            false,
                        )
                        .await;
                    }
                    "tools/call" => {
                        assert_eq!(request["params"]["name"], "echo");
                        assert_eq!(request["params"]["arguments"]["text"], "hello");
                        let body = json!({
                            "jsonrpc": "2.0",
                            "id": id,
                            "result": {"content": [{"type": "text", "text": "hello"}]}
                        });
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    other => panic!("unexpected method {other}"),
                }
            }
        });

        let path = std::env::temp_dir().join(format!(
            "harness-http-mcp-{}-{}.json",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        std::fs::write(
            &path,
            serde_json::to_string(&json!({
                "mcpServers": {
                    "remote": {
                        "url": format!("http://{addr}/mcp"),
                        "headers": {"authorization": "Bearer test-token"}
                    }
                }
            }))
            .unwrap(),
        )
        .unwrap();

        let manager = McpManager::connect(&path).await.unwrap();
        assert_eq!(manager.tools.len(), 1);
        assert_eq!(manager.tools[0].name, "remote__echo");
        let result = manager
            .call("remote__echo", json!({"text": "hello"}))
            .await
            .unwrap();
        assert_eq!(result, "hello");
        server.await.unwrap();
        let _ = std::fs::remove_file(path);
    }

    #[test]
    fn decodes_textual_resource_blobs() {
        let result = json!({
            "contents": [{
                "uri": "file:///hello.txt",
                "mimeType": "text/plain",
                "blob": "aGVsbG8="
            }]
        });
        assert_eq!(extract_resource_text(&result).unwrap(), "hello");
    }

    #[test]
    fn extract_text_preserves_embedded_resource_text() {
        let result = json!({
            "content": [
                {"type": "text", "text": "summary"},
                {"type": "resource", "resource": {"uri": "file:///a.txt", "text": "embedded"}}
            ]
        });
        assert_eq!(extract_text(&result).unwrap(), "summary\nembedded");
    }

    #[test]
    fn extracts_embedded_prompt_resource_text() {
        let content = json!({
            "type": "resource",
            "resource": {"uri": "file:///a.txt", "text": "embedded"}
        });
        assert_eq!(prompt_content_text(&content), "embedded");
    }

    #[test]
    fn extracts_prompt_messages() {
        let result = json!({
            "description": "Review prompt",
            "messages": [{
                "role": "user",
                "content": {"type": "text", "text": "review this"}
            }]
        });
        let text = extract_prompt_text(&result);
        assert!(text.contains("Review prompt"));
        assert!(text.contains(
            "user:
review this"
        ));
    }

    #[tokio::test]
    async fn discovers_resources_prompts_and_paginates() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let server = tokio::spawn(async move {
            for _ in 0..9 {
                let (mut stream, _) = listener.accept().await.unwrap();
                let (request, _headers) = read_http_request(&mut stream).await;
                let method = request["method"].as_str().unwrap_or("").to_string();
                let id = request.get("id").cloned().unwrap_or(Value::Null);
                let respond = |result: Value| json!({"jsonrpc": "2.0", "id": id, "result": result});
                match method.as_str() {
                    "initialize" => {
                        let body = respond(json!({
                            "protocolVersion": "2024-11-05",
                            "capabilities": {"tools": {}, "resources": {}, "prompts": {}},
                            "serverInfo": {"name": "mock", "version": "0"}
                        }));
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            true,
                        )
                        .await;
                    }
                    "notifications/initialized" => {
                        write_http_response(&mut stream, 202, "application/json", b"", false).await;
                    }
                    "tools/list" => {
                        let result = if request["params"].get("cursor").is_some() {
                            assert_eq!(request["params"]["cursor"], "tools-page-2");
                            json!({"tools": []})
                        } else {
                            json!({
                                "tools": [{"name": "echo", "inputSchema": {"type": "object"}}],
                                "nextCursor": "tools-page-2"
                            })
                        };
                        let body = respond(result);
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    "resources/list" => {
                        let body = respond(json!({
                            "resources": [{
                                "uri": "file:///README.md",
                                "name": "readme",
                                "description": "Project readme",
                                "mimeType": "text/markdown"
                            }]
                        }));
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    "resources/templates/list" => {
                        let body = respond(json!({
                            "resourceTemplates": [{
                                "uriTemplate": "file:///notes/{note}",
                                "name": "note",
                                "mimeType": "text/plain"
                            }]
                        }));
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    "prompts/list" => {
                        let body = respond(json!({
                            "prompts": [{
                                "name": "review",
                                "description": "Review code",
                                "arguments": [{"name": "code", "required": true}]
                            }]
                        }));
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    "resources/read" => {
                        assert_eq!(request["params"]["uri"], "file:///README.md");
                        let body = respond(json!({
                            "contents": [{
                                "uri": "file:///README.md",
                                "mimeType": "text/markdown",
                                "text": "readme text"
                            }]
                        }));
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    "prompts/get" => {
                        assert_eq!(request["params"]["name"], "review");
                        assert_eq!(request["params"]["arguments"]["code"], "fn main()");
                        let body = respond(json!({
                            "description": "Review code",
                            "messages": [{
                                "role": "user",
                                "content": {"type": "text", "text": "Review fn main()"}
                            }]
                        }));
                        write_http_response(
                            &mut stream,
                            200,
                            "application/json",
                            body.to_string().as_bytes(),
                            false,
                        )
                        .await;
                    }
                    other => panic!("unexpected method {other}"),
                }
            }
        });

        let path = std::env::temp_dir().join(format!(
            "harness-http-mcp-capabilities-{}-{}.json",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        std::fs::write(
            &path,
            serde_json::to_string(&json!({
                "mcpServers": {
                    "remote": {"url": format!("http://{addr}/mcp")}
                }
            }))
            .unwrap(),
        )
        .unwrap();

        let manager = McpManager::connect(&path).await.unwrap();
        assert_eq!(manager.tools.len(), 1);
        assert!(manager.has_resources());
        assert!(manager.has_prompts());
        let resources = manager.resources_json();
        assert_eq!(resources["resources"][0]["uri"], "file:///README.md");
        assert_eq!(resources["resources"][0]["server"], "remote");
        assert_eq!(
            resources["resourceTemplates"][0]["uriTemplate"],
            "file:///notes/{note}"
        );
        let prompts = manager.prompts_json();
        assert_eq!(prompts["prompts"][0]["name"], "review");
        assert_eq!(prompts["prompts"][0]["server"], "remote");
        let text = manager
            .read_resource("file:///README.md", None)
            .await
            .unwrap();
        assert_eq!(text, "readme text");
        let prompt = manager
            .get_prompt("review", json!({"code": "fn main()"}), None)
            .await
            .unwrap();
        assert!(prompt.contains("Review fn main()"));
        server.await.unwrap();
        let _ = std::fs::remove_file(path);
    }
}
