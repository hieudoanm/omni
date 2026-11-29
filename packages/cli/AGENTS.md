# Omni CLI (Rust)

Rust port of the Go CLI in [`packages/cli.go`](../cli.go) — a personal CLI
toolbox with an MCP server. Read the repo-root `AGENTS.md` for project-wide
conventions; this file covers the Rust port's layout and status.

## Commands

| Command             | Description                                       |
| ------------------- | ------------------------------------------------- |
| `make all`          | `format` + `lint` + `test` + `build`              |
| `make format`       | `cargo fmt`                                       |
| `make lint`         | `cargo clippy --all-targets -- -D warnings`       |
| `make test`         | `cargo test`                                      |
| `make build`        | Release build -> `bin/omni`                       |
| `make build-all`    | Cross-compile 4 targets into `bin/`               |
| `make build-darwin` | darwin amd64+arm64 builds                         |
| `make coverage`     | `cargo llvm-cov --html` (requires cargo-llvm-cov) |
| `make install`      | Build to `~/bin/omni`                             |
| `make clean`        | Remove `bin/` and `target/`                       |

Version comes from `build.rs`: `OMNI_VERSION` env var if set, otherwise
`<date +%Y.%m.%d.%H.%M.%S>-<git short sha>` — same format as the Go
`-ldflags -X` injection.

## Port status

All Go modules are ported. Most have since been migrated out — the crate now
contains only the games/bots/LLM front-end half:

| Module       | Notes                                                                                         |
| ------------ | --------------------------------------------------------------------------------------------- |
| `version`    | `OMNI_VERSION` env or `date-sha` from build.rs                                                |
| `completion` | bash/zsh/fish via `clap_complete`                                                             |
| `mcp`        | `mcp serve`/`--http` JSON-RPC server; tools exec via subprocess                               |
| `openapi`    | validate + openapi2postman (JSON/YAML via serde_yml)                                          |
| `write`      | summarize/grammar/rewrite/translate via OpenRouter                                            |
| `colors`     | hex/rgb/hcl/oklch/palette/random + figma list/name/hex/palettes                               |
| `casino`     | blackjack/poker/baccarat/slots/coin/dice/roulette; play cmds are ratatui TUIs (src/tui/)      |
| `openrouter` | models/status/serve/hook + `code` TUI — tool calls with y/N approval                          |
| `games`      | anagram/reaction/recall/typerace/wordle — interactive stdin prompts                           |
| `chess`      | elo, chess960, fen, pgn, play, setup + lichess/com APIs — shakmaty, hand-rolled PGN tokenizer |
| `telegram`   | all 60 Bot API leaves — token via --token/TELEGRAM_BOT_TOKEN                                  |
| `gemini`     | `code` TUI (ratatui) — model list + slash commands, GEMINI_API_KEY                            |

## Removed modules

`convert`, `port`, `calc`, `time`, `system`, `net`, and `crypto qrcode`
were deleted — ported to the open-deck server as HTTP endpoints
(`/net/*`, `/ports/*`, `/system/*`) or covered by OpenDeck client widgets.

`search`, `gh`, `docsify`, `data`, `file`, `pdf`, `image`, `video`, `web`,
`crypto`, `semver`, `doi`, `english`, `better`, and `history` were migrated to
the agent harness (`hieudoanm/crates/harness/src/tools/`, served as MCP tools
by the `hieudoanm-tools` binary) and deleted here. `requests.rs` stays —
`gemini`, `openrouter`, `write`, `telegram`, and `chess` still use it.
`browser.rs` moved with `web`.

## Key conventions

- **clap derive** — `src/cli.rs` holds the root `Parser` + `Subcommand`
  enum; `dispatch()` matches on parsed args. Each module exposes an `Args`
  struct (with `#[command(subcommand)]` where it has children) and a `run()`.
- **Module roots with children** use `Option<Sub>` + a help fallback via
  `<Args as clap::Args>::augment_args` so bare `omni <module>` prints help,
  matching cobra's `RunE: cmd.Help()`.
- **`--json` (`-j`)** — `global = true` arg on each module root; thread the
  bool down to leaf `run()` functions (Go read it via `cmd.Flags()`).
- **Output** — `println!` for plain output; JSON via
  `serde_json::to_string_pretty` where Go used `MarshalIndent`, compact
  `to_string` where Go used `json.Marshal`.
- **Errors** — `anyhow::Result`; main prints `Error: {e:#}` and exits 1.
- **Interactive input** — Go used `survey.AskOne`; Rust prints `Text: ` and
  reads a line from stdin (`convert::internal::resolve_text`).

## Shared libs mapping (Go -> Rust)

| Go (`cli.go/src/libs/`) | Rust (`src/`)                                                                     | Status |
| ----------------------- | --------------------------------------------------------------------------------- | ------ |
| `history`               | removed — lives in `hieudoanm/crates/harness/src/tools/history.rs`                | moved  |
| `requests`              | `requests.rs` (ureq, blocking)                                                    | done   |
| `theme`, `colors`       | `tui/theme.rs` — ANSI-256 palette matching Go lipgloss colours in ratatui widgets | done   |
| `browser` (go-rod)      | removed — lives in `hieudoanm/crates/harness/src/tools/browser.rs`                | moved  |
| `chat`                  | done — `src/tui/chat.rs` shared chat view (markdown via termimad→ansi-to-tui)     |        |
| `mcp`                   | `mcp.rs`                                                                          | done   |
| `number`                | covered per-module                                                                | done   |
| `api` (Gemini vendored) | `gemini/client.rs` (ureq)                                                         | done   |

## Gotchas

- `unicode_categories` + `unicode-normalization` replace Go's
  `unicode.IsMark`/`norm.NFD` for `convert deburr`.
- URL encode/decode (`convert url`) is hand-rolled to match Go's
  `url.QueryEscape`/`QueryUnescape` exactly (`+` for space, `~` unescaped).
- `Cargo.lock` is committed (binary crate).
