# TREE

```text
omni-cli/                          # package: three thin binaries
├── src/bin/
│   ├── [omni.rs](./src/bin/omni.rs)                  # `omni` — calls omni_core::cli
│   ├── [hieudoanm.rs](./src/bin/hieudoanm.rs)        # agent harness REPL/run/serve/TUI
│   └── [hieudoanm-tools.rs](./src/bin/hieudoanm-tools.rs)  # MCP server over omni_core::tools
├── [Makefile](./Makefile)        # format/lint/test/build/build-all/install/clean
├── [package.json](./package.json) # @omni/cli (turbo shim -> make)
├── [README.md](./README.md)
└── [AGENTS.md](./AGENTS.md)

omni-core/                         # library crate (all implementation)
└── src/
    ├── [lib.rs](../omni-core/src/lib.rs)     # pub mod declarations
    ├── [cli.rs](../omni-core/src/cli.rs)     # clap root command + dispatch (omni)
    ├── [version.rs](../omni-core/src/version.rs)
    ├── [requests.rs](../omni-core/src/requests.rs)  # HTTP client (ureq)
    ├── agent/config/eval/llm/mcp/permissions/serve/agent_tui.rs  # harness
    ├── tools/                   # MCP toolbox (hieudoanm-tools)
    ├── casino/                  # blackjack/poker/baccarat/slots/coin/dice/roulette
    ├── games/                   # anagram/reaction/recall/typerace/wordle
    ├── telegram/                # all 60 Bot API leaves
    └── tui/                     # shared ratatui theme for casino games
```
