# harness CLI (Rust)

Personal CLI toolbox — the Go implementation this was ported from has been
removed (see git history). Read the repo-root `AGENTS.md` for project-wide
conventions; this file covers the binary package's layout and status.

This package is thin: all implementation lives in the `open-harness-core`
library crate (`../open-harness-core`). `src/bin/` holds three binaries —
`harness` (casino/games/telegram toolbox), `hieudoanm` (agent harness), and
`hieudoanm-tools` (MCP server over the toolbox tools).

## Commands

| Command             | Description                                                            |
| ------------------- | ---------------------------------------------------------------------- |
| `make all`          | `format` + `lint` + `test` + `build`                                   |
| `make format`       | `cargo fmt --all`                                                      |
| `make lint`         | `cargo clippy --workspace --all-targets -- -D warnings`                |
| `make test`         | `cargo test --workspace`                                               |
| `make build`        | Release build -> `bin/harness`                                         |
| `make build-all`    | Cross-compile 4 targets into `bin/`                                    |
| `make build-darwin` | darwin amd64+arm64 builds                                              |
| `make coverage`     | `cargo llvm-cov --html` (requires cargo-llvm-cov)                      |
| `make install`      | Build to `~/bin/harness`                                               |
| `make clean`        | Remove `bin/` + `cargo clean -p open-harness-cli -p open-harness-core` |

Version comes from `../open-harness-core/build.rs`: `OPEN_HARNESS_VERSION` env
var if set, otherwise `<date +%Y.%m.%d.%H.%M.%S>-<git short sha>` — same format
as the Go `-ldflags -X` injection.

## Status

All Go modules are ported. Most have since been migrated out — the `harness`
command tree in `open-harness-core` now contains only the games and bots half:

| Module     | Notes                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------- |
| `version`  | `OPEN_HARNESS_VERSION` env or `date-sha` from build.rs                                   |
| `casino`   | blackjack/poker/baccarat/slots/coin/dice/roulette; play cmds are ratatui TUIs (src/tui/) |
| `games`    | anagram/reaction/recall/typerace/wordle — interactive stdin prompts                      |
| `telegram` | all 60 Bot API leaves — token via --token/TELEGRAM_BOT_TOKEN                             |

## Removed modules

`openrouter` (models/status/serve/hook + `code` TUI) and `gemini` (`code` TUI)
were removed — the chat TUI and OpenRouter probing/model-resolution logic were
ported to `hieudoanm/free.tokens` (`free-tokens tui`).

`convert`, `port`, `calc`, `time`, `system`, `net`, and `crypto qrcode` were
deleted — ported to the open-deck server as HTTP endpoints (`/net/*`,
`/ports/*`, `/system/*`) or covered by OpenDeck client widgets.

`search`, `gh`, `docsify`, `data`, `file`, `pdf`, `image`, `video`, `web`,
`crypto`, `semver`, `doi`, `english`, `better`, `history`, `chess`, and `colors`
(colour conversion/palettes/figma — now the standalone `hieudoanm/colors` repo:
`colors` CLI, WASM, and VS Code/Zed/JetBrains extensions) were migrated to the
agent harness (`crates/open-harness-core/src/tools/`, served as MCP tools by the
`hieudoanm-tools` binary) and deleted here. `requests.rs` stays — `telegram`
still uses it. `browser.rs` moved with `web`. `openapi` was removed — covered by
the `api` repo's converter (`api convert` + `api-mcp` tools).

`completion`, `write`, and `mcp` were removed — shell completions are generated
by clap at build time if needed, the OpenRouter text tools were superseded by
`hieudoanm/free.tokens`, and MCP exposure moved to the `hieudoanm-tools` harness
server.

## Conventions

- **clap derive** — `../open-harness-core/src/cli.rs` holds the root `Parser` +
  `Subcommand` enum; `dispatch()` matches on parsed args. Each module exposes an
  `Args` struct (with `#[command(subcommand)]` where it has children) and a
  `run()`.
- **Module roots with children** use `Option<Sub>` + a help fallback via
  `<Args as clap::Args>::augment_args` so bare `harness <module>` prints help,
  matching cobra's `RunE: cmd.Help()`.
- **`--json` (`-j`)** — `global = true` arg on each module root; thread the bool
  down to leaf `run()` functions (Go read it via `cmd.Flags()`).
- **Output** — `println!` for plain output; JSON via
  `serde_json::to_string_pretty` where Go used `MarshalIndent`, compact
  `to_string` where Go used `json.Marshal`.
- **Errors** — `anyhow::Result`; main prints `Error: {e:#}` and exits 1.
- **Interactive input** — Go used `survey.AskOne`; Rust prints `Text: ` and
  reads a line from stdin (`convert::internal::resolve_text`).

## Library mapping (Go -> Rust)

| Go (`cli.go/src/libs/`) | Rust (`src/`)                                                                     | Status |
| ----------------------- | --------------------------------------------------------------------------------- | ------ |
| `history`               | removed — lives in `crates/open-harness-core/src/tools/history.rs`                | moved  |
| `requests`              | `requests.rs` (ureq, blocking)                                                    | done   |
| `theme`, `colors`       | `tui/theme.rs` — ANSI-256 palette matching Go lipgloss colours in ratatui widgets | done   |
| `browser` (go-rod)      | removed — lives in `crates/open-harness-core/src/tools/browser.rs`                | moved  |
| `chat`                  | removed — ported to `hieudoanm/free.tokens` (`free-tokens tui`)                   | moved  |
| `mcp`                   | removed — MCP exposure lives in `crates/open-harness-core` (`hieudoanm-tools`)    | moved  |
| `number`                | covered per-module                                                                | done   |
| `api` (Gemini vendored) | removed — `gemini code` ported to `hieudoanm/free.tokens`                         | moved  |

## Gotchas

- `unicode_categories` + `unicode-normalization` replace Go's
  `unicode.IsMark`/`norm.NFD` for `convert deburr`.
- URL encode/decode (`convert url`) is hand-rolled to match Go's
  `url.QueryEscape`/`QueryUnescape` exactly (`+` for space, `~` unescaped).
- The workspace `Cargo.lock` at the repo root is committed.
