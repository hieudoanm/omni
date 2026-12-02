# TREE

```text
├── src/
│   ├── [cli.rs](./src/cli.rs)                  # clap root command + dispatch
│   ├── [main.rs](./src/main.rs)                # entrypoint
│   ├── [requests.rs](./src/requests.rs)        # HTTP client (ureq, 15s timeout)
│   ├── [version.rs](./src/version.rs)          # version command
│   ├── games/                                   # anagram/reaction/recall/typerace/wordle
│   │   ├── [mod.rs](./src/games/mod.rs)
│   │   ├── [internal.rs](./src/games/internal.rs)  # 10,268-word embedded list
│   │   └── anagram/reaction/recall/typerace/wordle.rs
│   ├── casino/                                  # blackjack/poker/baccarat/slots/coin/dice/roulette
│   │   ├── [mod.rs](./src/casino/mod.rs)
│   │   ├── [internal.rs](./src/casino/internal.rs)  # Card/Suit/deck/display
│   │   ├── blackjack/                           # cheatsheet/count/play (ratatui TUI)
│   │   ├── poker/                               # hand/odds/play
│   │   ├── baccarat/                            # rules/strategy/play
│   │   └── coin/dice/roulette/slots.rs
│   ├── telegram/                                # all 60 Bot API leaves (16 groups)
│   │   ├── [mod.rs](./src/telegram/mod.rs)
│   │   └── [internal.rs](./src/telegram/internal.rs)  # token resolution + POST wrapper
│   └── tui/                                     # shared ratatui helpers (theme + event loop)
│       ├── [mod.rs](./src/tui/mod.rs)
│       └── [theme.rs](./src/tui/theme.rs)
├── [build.rs](./build.rs)                      # OMNI_VERSION injection
├── [Cargo.toml](./Cargo.toml)
├── [Makefile](./Makefile)                      # format/lint/test/build/build-all/install/clean
├── [package.json](./package.json)              # @omni/cli
├── [README.md](./README.md)
└── [AGENTS.md](./AGENTS.md)
```
