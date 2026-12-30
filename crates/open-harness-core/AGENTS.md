# AGENTS.md — crates/open-harness-core (`open-harness-core`)

Shared library for the open.harness CLI binaries: the agent harness (MCP
client + LLM agent loop), the `src/tools/` toolbox served by `harness-tools`,
and the `harness` command modules (`casino`, `games`, `telegram`, `cli`,
`version`).

Binaries live in `crates/open-harness-cli` (`harness`, `harness-agent`,
`harness-tools`) and are thin dispatchers over this crate.

## Modules

- Agent harness: `agent`, `config`, `eval`, `llm`, `mcp`, `permissions`,
  `serve`, `hooks`, `agent_tui` (ratatui chat UI for `harness-agent tui`)
- Toolbox: `tools/` — MCP tool definitions + implementations
- harness CLI: `cli` (clap root + dispatch), `casino`, `games`, `telegram`,
  `requests`, `tui` (casino theme), `version`

## Commands

```bash
cargo build -p open-harness-core
cargo test -p open-harness-core
cargo clippy -p open-harness-core --all-targets -- -D warnings
```

## Conventions

- Agent loop must surface loading/error states for every async step.
- Tool permissions go through `permissions.rs` — never bypass the gate.
- Keep LLM provider specifics inside `llm.rs`; tools stay provider-agnostic.
- MCP transport and protocol specifics belong in `mcp.rs`; stdio and
  streamable-HTTP servers must expose the same `McpManager` interface to the
  agent loop, including paginated tool/resource/prompt discovery.
- Lifecycle hook execution belongs in `hooks.rs`; hooks may add restrictions or
  observability but must not bypass `permissions.rs`.
- CLI modules follow clap derive: each exposes an `Args` struct and `run()`;
  `--json` (`-j`) is a `global` arg threaded down to leaf commands.

## Validation

`cargo test -p open-harness-core` + workspace clippy/fmt clean.
