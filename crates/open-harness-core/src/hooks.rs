//! Lifecycle hooks for tool calls.
//!
//! Hooks are user-configured shell commands. Pre-tool hooks receive the
//! proposed call as JSON on stdin and may deny it; post-tool hooks receive the
//! completed outcome for auditing, metrics, or side effects. Hook commands are
//! trusted local configuration, just like MCP server commands.

use serde::Deserialize;
use serde_json::{Value, json};
use std::time::Duration;
use tokio::io::AsyncWriteExt;

const DEFAULT_TIMEOUT_SECS: u64 = 10;
const MAX_TIMEOUT_SECS: u64 = 120;
const MAX_OUTPUT_CHARS: usize = 16_000;

fn wildcard() -> String {
    "*".to_string()
}

fn default_timeout() -> u64 {
    DEFAULT_TIMEOUT_SECS
}

/// A shell command run at a tool lifecycle point.
#[derive(Debug, Clone, Deserialize)]
pub struct Hook {
    /// Exact tool name or trailing-`*` prefix pattern.
    #[serde(rename = "match", alias = "matcher", default = "wildcard")]
    pub matcher: String,
    /// Shell command. JSON input is provided on stdin.
    pub command: String,
    /// Seconds before the hook is killed (default 10, max 120).
    #[serde(rename = "timeoutSecs", alias = "timeout", default = "default_timeout")]
    pub timeout_secs: u64,
    /// When true, hook execution failures deny the tool call instead of only
    /// producing a diagnostic. Exit 2 and JSON deny decisions always deny.
    #[serde(default)]
    pub required: bool,
}

/// Tool lifecycle hooks. `preTool` hooks run before permission prompts;
/// `postTool` hooks run after successful or failed execution, but not when a
/// call was denied before execution.
#[derive(Debug, Clone, Default, Deserialize)]
pub struct Hooks {
    #[serde(rename = "preToolUse", alias = "preTool", default)]
    pub pre_tool: Vec<Hook>,
    #[serde(rename = "postToolUse", alias = "postTool", default)]
    pub post_tool: Vec<Hook>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum HookDecision {
    Allow,
    Deny(String),
}

#[derive(Debug, Clone)]
pub struct PreHookReport {
    pub decision: HookDecision,
    pub diagnostics: Vec<String>,
}

impl PreHookReport {
    fn allow() -> Self {
        Self {
            decision: HookDecision::Allow,
            diagnostics: Vec::new(),
        }
    }
}

impl Hooks {
    pub fn is_empty(&self) -> bool {
        self.pre_tool.is_empty() && self.post_tool.is_empty()
    }

    pub fn extend(&mut self, other: Hooks) {
        self.pre_tool.extend(other.pre_tool);
        self.post_tool.extend(other.post_tool);
    }

    /// Run matching pre-tool hooks. The first deny decision wins.
    pub async fn pre_tool(&self, tool: &str, arguments: &Value) -> PreHookReport {
        let mut report = PreHookReport::allow();
        for hook in self.matching(&self.pre_tool, tool) {
            let input = json!({
                "hook": "preToolUse",
                "tool": tool,
                "arguments": arguments,
                "cwd": cwd(),
            });
            match execute(hook, input).await {
                Ok(output) if output.status.success() => {
                    if let Some(reason) = stdout_deny_reason(&output.stdout) {
                        report.decision = HookDecision::Deny(reason);
                        break;
                    }
                }
                Ok(output) if output.status.code() == Some(2) => {
                    let reason = output_text(&output.stderr)
                        .or_else(|| output_text(&output.stdout))
                        .unwrap_or_else(|| "denied by pre-tool hook".to_string());
                    report.decision = HookDecision::Deny(reason);
                    break;
                }
                Ok(output) => {
                    let detail = format!("pre-tool hook exited with {}", output.status);
                    if hook.required {
                        report.decision = HookDecision::Deny(detail);
                        break;
                    }
                    report.diagnostics.push(with_stderr(detail, &output.stderr));
                }
                Err(error) => {
                    let detail = format!("pre-tool hook failed: {error}");
                    if hook.required {
                        report.decision = HookDecision::Deny(detail);
                        break;
                    }
                    report.diagnostics.push(detail);
                }
            }
        }
        report
    }

    /// Run matching post-tool hooks. They cannot change the outcome; failures
    /// are returned as diagnostics.
    pub async fn post_tool(
        &self,
        tool: &str,
        arguments: &Value,
        result: &Result<String, anyhow::Error>,
        duration: Duration,
    ) -> Vec<String> {
        let mut diagnostics = Vec::new();
        let (success, output, error) = match result {
            Ok(text) => (true, cap_chars(text, MAX_OUTPUT_CHARS), String::new()),
            Err(e) => (
                false,
                String::new(),
                cap_chars(&format!("{e:#}"), MAX_OUTPUT_CHARS),
            ),
        };
        for hook in self.matching(&self.post_tool, tool) {
            let input = json!({
                "hook": "postToolUse",
                "tool": tool,
                "arguments": arguments,
                "success": success,
                "output": output,
                "error": error,
                "durationMs": duration.as_millis(),
                "cwd": cwd(),
            });
            match execute(hook, input).await {
                Ok(output) if output.status.success() => {}
                Ok(output) => diagnostics.push(with_stderr(
                    format!("post-tool hook exited with {}", output.status),
                    &output.stderr,
                )),
                Err(error) => diagnostics.push(format!("post-tool hook failed: {error}")),
            }
        }
        diagnostics
    }

    fn matching<'a>(&'a self, hooks: &'a [Hook], tool: &str) -> Vec<&'a Hook> {
        hooks
            .iter()
            .filter(|hook| {
                crate::permissions::matches_any(std::slice::from_ref(&hook.matcher), tool)
            })
            .collect()
    }
}

fn cwd() -> String {
    std::env::current_dir()
        .map(|p| p.display().to_string())
        .unwrap_or_default()
}

fn output_text(bytes: &[u8]) -> Option<String> {
    let text = String::from_utf8_lossy(bytes).trim().to_string();
    (!text.is_empty()).then_some(text)
}

fn with_stderr(mut detail: String, stderr: &[u8]) -> String {
    if let Some(text) = output_text(stderr) {
        detail.push_str(": ");
        detail.push_str(&cap_chars(&text, 500));
    }
    detail
}

fn stdout_deny_reason(stdout: &[u8]) -> Option<String> {
    let text = String::from_utf8_lossy(stdout);
    let value: Value = serde_json::from_str(text.trim()).ok()?;
    let deny = value.get("decision").and_then(Value::as_str) == Some("deny")
        || value
            .pointer("/hookSpecificOutput/permissionDecision")
            .and_then(Value::as_str)
            == Some("deny");
    if !deny {
        return None;
    }
    Some(
        value
            .get("reason")
            .and_then(Value::as_str)
            .or_else(|| {
                value
                    .pointer("/hookSpecificOutput/permissionDecisionReason")
                    .and_then(Value::as_str)
            })
            .unwrap_or("denied by pre-tool hook")
            .to_string(),
    )
}

fn cap_chars(text: &str, max: usize) -> String {
    text.chars().take(max).collect()
}

fn shell(command: &str) -> tokio::process::Command {
    #[cfg(windows)]
    {
        let mut cmd = tokio::process::Command::new("cmd");
        cmd.args(["/C", command]);
        cmd
    }
    #[cfg(not(windows))]
    {
        let mut cmd = tokio::process::Command::new("sh");
        cmd.args(["-c", command]);
        cmd
    }
}

async fn execute(hook: &Hook, input: Value) -> anyhow::Result<std::process::Output> {
    let mut payload = serde_json::to_vec(&input)?;
    payload.push(b'\n');
    let mut command = shell(&hook.command);
    command
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .kill_on_drop(true);
    let mut child = command.spawn()?;
    let mut stdin = child
        .stdin
        .take()
        .ok_or_else(|| anyhow::anyhow!("hook stdin unavailable"))?;
    let writer = tokio::spawn(async move {
        // BrokenPipe is expected for hooks that exit without reading stdin.
        let _ = stdin.write_all(&payload).await;
        drop(stdin);
    });

    let timeout = Duration::from_secs(hook.timeout_secs.clamp(1, MAX_TIMEOUT_SECS));
    let output = match tokio::time::timeout(timeout, child.wait_with_output()).await {
        Ok(result) => result?,
        Err(_) => {
            writer.abort();
            anyhow::bail!("timed out after {}s", timeout.as_secs());
        }
    };
    writer.abort();
    Ok(output)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn hook(command: &str) -> Hook {
        Hook {
            matcher: "*".into(),
            command: command.into(),
            timeout_secs: 5,
            required: false,
        }
    }

    #[tokio::test]
    async fn pre_hook_exit_two_denies() {
        let mut hooks = Hooks::default();
        hooks
            .pre_tool
            .push(hook("printf denied-by-test >&2; exit 2"));
        let report = hooks.pre_tool("test__tool", &json!({})).await;
        assert_eq!(report.decision, HookDecision::Deny("denied-by-test".into()));
    }

    #[tokio::test]
    async fn pre_hook_json_output_denies() {
        let mut hooks = Hooks::default();
        hooks.pre_tool.push(hook(
            "printf '%s' '{\"decision\":\"deny\",\"reason\":\"policy\"}'",
        ));
        let report = hooks.pre_tool("test__tool", &json!({})).await;
        assert_eq!(report.decision, HookDecision::Deny("policy".into()));
    }

    #[tokio::test]
    async fn optional_hook_failure_warns_but_allows() {
        let mut hooks = Hooks::default();
        hooks.pre_tool.push(hook("exit 7"));
        let report = hooks.pre_tool("test__tool", &json!({})).await;
        assert_eq!(report.decision, HookDecision::Allow);
        assert_eq!(report.diagnostics.len(), 1);
    }

    #[tokio::test]
    async fn required_hook_failure_denies() {
        let mut hooks = Hooks::default();
        let mut h = hook("exit 7");
        h.required = true;
        hooks.pre_tool.push(h);
        let report = hooks.pre_tool("test__tool", &json!({})).await;
        assert!(matches!(report.decision, HookDecision::Deny(_)));
    }

    #[tokio::test]
    async fn hook_receives_tool_json_on_stdin() {
        let mut hooks = Hooks::default();
        hooks.pre_tool.push(hook(
            "read line; case \"$line\" in *'\"tool\":\"test__tool\"'*) ;; *) exit 2;; esac; case \"$line\" in *'\"answer\":42'*) exit 0;; *) exit 2;; esac",
        ));
        let report = hooks.pre_tool("test__tool", &json!({"answer": 42})).await;
        assert_eq!(report.decision, HookDecision::Allow);
    }

    #[tokio::test]
    async fn matcher_uses_exact_or_prefix_glob() {
        let mut hooks = Hooks::default();
        let mut h = hook("exit 2");
        h.matcher = "other__*".into();
        hooks.pre_tool.push(h);
        let report = hooks.pre_tool("test__tool", &json!({})).await;
        assert_eq!(report.decision, HookDecision::Allow);
    }

    #[tokio::test]
    async fn post_hook_receives_outcome_json_on_stdin() {
        let mut hooks = Hooks::default();
        hooks.post_tool.push(hook(
            "read line; case \"$line\" in *'\"success\":true'*);; *) exit 3;; esac; case \"$line\" in *'\"output\":\"ok\"'*);; *) exit 4;; esac; case \"$line\" in *'\"durationMs\"'*) exit 0;; *) exit 5;; esac",
        ));
        let diagnostics = hooks
            .post_tool(
                "test__tool",
                &json!({"answer": 42}),
                &Ok("ok".to_string()),
                Duration::from_millis(1),
            )
            .await;
        assert!(diagnostics.is_empty(), "{diagnostics:?}");
    }

    #[tokio::test]
    async fn post_hook_failure_is_diagnostic_only() {
        let mut hooks = Hooks::default();
        hooks.post_tool.push(hook("printf post-error >&2; exit 3"));
        let diagnostics = hooks
            .post_tool(
                "test__tool",
                &json!({}),
                &Ok("ok".to_string()),
                Duration::from_millis(1),
            )
            .await;
        assert_eq!(diagnostics.len(), 1);
        assert!(diagnostics[0].contains("post-error"));
    }
}
