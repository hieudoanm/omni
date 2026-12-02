# AGENTS.md — crates/omni-core (`omni-core`)

Shared library for the Omni CLI binaries: the agent harness (MCP client +
LLM agent loop), the `src/tools/` toolbox served by `hieudoanm-tools`, and
the `omni` command modules (`casino`, `games`, `telegram`, `cli`, `version`).

Binaries live in `crates/omni-cli` (`omni`, `hieudoanm`,
`hieudoanm-tools`) and are thin dispatchers over this crate.

## Modules

- Agent harness: `agent`, `config`, `eval`, `llm`, `mcp`, `permissions`,
  `serve`, `agent_tui` (ratatui chat UI for `hieudoanm tui`)
- Toolbox: `tools/` — MCP tool definitions + implementations
- Omni CLI: `cli` (clap root + dispatch), `casino`, `games`, `telegram`,
  `requests`, `tui` (casino theme), `version`

## Commands

```bash
cargo build -p omni-core
cargo test -p omni-core
cargo clippy -p omni-core --all-targets -- -D warnings
```

## Conventions

- Agent loop must surface loading/error states for every async step.
- Tool permissions go through `permissions.rs` — never bypass the gate.
- Keep LLM provider specifics inside `llm.rs`; tools stay provider-agnostic.
- CLI modules follow clap derive: each exposes an `Args` struct and `run()`;
  `--json` (`-j`) is a `global` arg threaded down to leaf commands.

## Validation

`cargo test -p omni-core` + workspace clippy/fmt clean.
