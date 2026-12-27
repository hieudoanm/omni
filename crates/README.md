# crates/ — omni Rust workspace

The Rust workspace behind omni — shared module registry and harness logic
consumed by the CLI.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions, landing)
never reimplement shared logic — they consume these crates.

| Crate                     | Kind            | Purpose                                                                       |
| ------------------------- | --------------- | ----------------------------------------------------------------------------- |
| [`omni-cli`](omni-cli/)   | binary (`omni`) | Omni CLI binaries - omni toolbox, hieudoanm agent, hieudoanm-tools MCP server |
| [`omni-core`](omni-core/) | library         | Omni core library - agent harness, MCP tools, and CLI command modules         |

## Layering

```
omni-cli ──▶ omni-core
```

`omni-core` owns the shared logic; consumers stay thin shells over it.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p omni-cli       # run the CLI
```
