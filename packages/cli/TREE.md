# TREE

```text
├── src/
│   ├── [cli.rs](./src/cli.rs)                  # clap root command + dispatch
│   ├── [main.rs](./src/main.rs)                # entrypoint + history tracking
│   ├── [history.rs](./src/history.rs)          # ~/.omni/history.jsonl store
│   ├── [history_cmd.rs](./src/history_cmd.rs)  # history list/search/clear/stats
│   ├── [requests.rs](./src/requests.rs)        # HTTP client (ureq, 15s timeout)
│   ├── [version.rs](./src/version.rs)          # version command
│   ├── [completion.rs](./src/completion.rs)    # shell completion (clap_complete)
│   ├── [write.rs](./src/write.rs)              # write summarize/grammar/rewrite/translate
│   ├── [openapi.rs](./src/openapi.rs)          # openapi validate + openapi2postman
│   ├── [mcp.rs](./src/mcp.rs)                  # MCP JSON-RPC stdio server + tool exec
│   ├── [mcp/http.rs](./src/mcp/http.rs)        # MCP streamable-HTTP transport
│   ├── better/                                 # better unix command replacements
│   │   ├── [mod.rs](./src/better/mod.rs)       # shared table printer + human_size
│   │   └── du/env/find/ls/ps/psaux/which.rs
│   ├── colors/                                 # colour conversion + Figma palettes
│   │   ├── [mod.rs](./src/colors/mod.rs)       # shared read_line + printers
│   │   ├── [internal.rs](./src/colors/internal.rs)  # rgb/hsl/hcl/oklch/cmyk/hex maths
│   │   ├── figma/                              # figma list/name/hex/palettes
│   │   │   ├── [mod.rs](./src/colors/figma/mod.rs)
│   │   │   ├── [internal.rs](./src/colors/figma/internal.rs)  # 797 colours + 144 palettes
│   │   │   └── list/name/hex/palettes.rs
│   │   └── hex/hcl/oklch/palette/random/rgb.rs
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
│   ├── openrouter/                              # models/status/serve/hook/code REPL
│   │   ├── [mod.rs](./src/openrouter/mod.rs)
│   │   ├── [code.rs](./src/openrouter/code.rs)      # agentic REPL: tools + approval + slash cmds
│   │   ├── [lib.rs](./src/openrouter/lib.rs)    # model types + free-model filter
│   │   ├── [config.rs](./src/openrouter/config.rs)  # config + OPEN_ROUTER_API_KEY
│   │   ├── models.rs                            # free model list/search/group
│   │   ├── status.rs                            # probe -> OK/ratelimited/restricted/error
│   │   ├── serve.rs                             # GET / + POST /chat server
│   │   └── hook.rs                              # Telegram webhook + ngrok
│   ├── chess/                                   # elo/chess960/fen/pgn/play/setup + lichess/com APIs
│   │   ├── [mod.rs](./src/chess/mod.rs)
│   │   ├── [pgn_parse.rs](./src/chess/pgn_parse.rs)  # PGN tokenizer (tags/comments/variations/NAGs)
│   │   ├── [internal.rs](./src/chess/internal.rs)    # lichess client + helpers
│   │   ├── lichess/                            # user/puzzle/game/player/tv/streamer/crosstable/tournament/team/study/tablebase/opening
│   │   └── com/                                # club/country/leaderboards/match/player/puzzle/streamer/titled/tournament
│   ├── telegram/                                # all 60 Bot API leaves (16 groups)
│   │   ├── [mod.rs](./src/telegram/mod.rs)
│   │   └── [internal.rs](./src/telegram/internal.rs)  # token resolution + POST wrapper
│   ├── gemini/                                  # `code` line-based REPL (Go: Bubble Tea TUI)
│   │   ├── [mod.rs](./src/gemini/mod.rs)
│   │   └── client.rs                            # generateContent client + model list
│   └── tui/                                     # shared ratatui widgets (chat view, theme)
│       ├── [mod.rs](./src/tui/mod.rs)
│       ├── [chat.rs](./src/tui/chat.rs)
│       └── [theme.rs](./src/tui/theme.rs)
├── [build.rs](./build.rs)                      # OMNI_VERSION injection
├── [Cargo.toml](./Cargo.toml)
├── [Makefile](./Makefile)                      # format/lint/test/build/build-all/install/clean
├── [package.json](./package.json)              # @omni/cli
├── [README.md](./README.md)
└── [AGENTS.md](./AGENTS.md)
```
