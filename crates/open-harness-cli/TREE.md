# TREE

```text
open-harness-cli/                          # package: three thin binaries
├── src/bin/
│   ├── [harness.rs](./src/bin/harness.rs)            # `harness` — calls open_harness_core::cli
│   ├── [hieudoanm.rs](./src/bin/hieudoanm.rs)        # agent harness REPL/run/serve/TUI
│   └── [hieudoanm-tools.rs](./src/bin/hieudoanm-tools.rs)  # MCP server over open_harness_core::tools
├── [Makefile](./Makefile)        # format/lint/test/build/build-all/install/clean
├── [package.json](./package.json) # @open-harness/cli (turbo shim -> make)
├── [README.md](./README.md)
└── [AGENTS.md](./AGENTS.md)

open-harness-core/                         # library crate (all implementation)
└── src/
    ├── [lib.rs](../open-harness-core/src/lib.rs)     # pub mod declarations
    ├── [cli.rs](../open-harness-core/src/cli.rs)     # clap root command + dispatch (harness)
    ├── [version.rs](../open-harness-core/src/version.rs)
    ├── [requests.rs](../open-harness-core/src/requests.rs)  # HTTP client (ureq)
    ├── agent/config/eval/llm/mcp/permissions/serve/agent_tui.rs  # harness
    ├── tools/                   # MCP toolbox (hieudoanm-tools)
    ├── casino/                  # blackjack/poker/baccarat/slots/coin/dice/roulette
    ├── games/                   # anagram/reaction/recall/typerace/wordle
    ├── telegram/                # all 60 Bot API leaves
    └── tui/                     # shared ratatui theme for casino games
```
