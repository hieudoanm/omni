# crates/ — open.harness Rust workspace

The Rust workspace behind open.harness — shared module registry and harness
logic consumed by the CLI.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions, landing)
never reimplement shared logic — they consume these crates.

| Crate                                     | Kind               | Purpose                                                                                  |
| ----------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------- |
| [`open-harness-cli`](open-harness-cli/)   | binary (`harness`) | open.harness CLI binaries - harness toolbox, hieudoanm agent, hieudoanm-tools MCP server |
| [`open-harness-core`](open-harness-core/) | library            | open.harness core library - agent harness, MCP tools, and CLI command modules            |

## Layering

```
open-harness-cli ──▶ open-harness-core
```

`open-harness-core` owns the shared logic; consumers stay thin shells over it.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p open-harness-cli --bin harness  # run the CLI
```
