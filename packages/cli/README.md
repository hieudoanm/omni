# Omni CLI (Rust)

A personal CLI toolbox — Rust port of the Go implementation in
[`packages/cli.go`](../cli.go). Single `omni` binary built with Cargo.

## Status

The utilitarian modules have been migrated out: `net`/`system`/`port`/`time`/
`calc`/`convert`/`crypto qrcode` moved to the
[open-deck server](https://github.com/hieudoanm/open.deck), and
`search`/`gh`/`docsify`/`data`/`file`/`pdf`/`image`/`video`/`web`/`crypto`/
`semver`/`doi`/`english`/`better`/`history` now live in the `harness`
crate (`hieudoanm-tools` MCP server). What remains is the games, bots, and
LLM front-end half:

- `version` — print version (`OMNI_VERSION` env or `date-sha` from build.rs)
- `completion` — bash/zsh/fish scripts via `clap_complete`
- `mcp` — `serve`: JSON-RPC 2.0 MCP server over stdio (plus `--http`
  streamable-HTTP transport) exposing all commands as tools
- `openapi` — `validate`, `openapi2postman` (JSON/YAML specs)
- `write` — `summarize`, `grammar`, `rewrite`, `translate` (OpenRouter)
- `colors` — `hex`, `rgb`, `hcl`, `oklch`, `palette`, `random`,
  `figma` (`list`/`name`/`hex`/`palettes`)
- `casino` — `blackjack` (`cheatsheet`/`count`/`play`), `poker`
  (`odds`/`play`), `baccarat` (`play`/`strategy`), `slots`, `coin`,
  `dice`, `roulette` (play commands auto-play; Go used Bubble Tea TUIs)
- `openrouter` — `models`, `status`, `serve` (local chat API),
  `hook` (Telegram webhook + ngrok), `code` (agentic REPL with tool approval)
- `games` — `anagram`, `reaction`, `recall`, `typerace`, `wordle`
  (interactive stdin prompts; `wordle --json` emits the result)
- `chess` — `elo`, `chess960`, `fen`, `pgn`, `play`, `setup`, `lichess`, `com`
- `telegram` — `bot`, `callback`, `chat`, `contact`, `dice`, `forum`, `game`,
  `gift`, `inline`, `invoice`, `location`, `message`, `poll`, `sticker`,
  `venue`, `webhook`
- `gemini` — `code` REPL with model switching (Go used a Bubble Tea TUI)

See `AGENTS.md` for the status table.

## Commands

```bash
make build      # release build -> bin/omni
make build-all  # cross-compile linux/darwin x86_64/arm64 into bin/
make test       # cargo test
make lint       # cargo clippy --all-targets -- -D warnings
make format     # cargo fmt
make install    # install to ~/bin/omni
make clean      # remove bin/ and target/
```

Version is injected at build time: `OMNI_VERSION=<date>-<sha> make build`,
or computed automatically by `build.rs` (`YYYY.MM.DD.HH.MM.SS-<short-sha>`).

## Conventions

- clap (derive) command tree in `src/cli.rs`; each module mirrors the Go
  `src/cmd/<module>` layout under `src/`.
- `--json` / `-j` is a `global` arg on each module root, matching the Go
  persistent flag.
- Interactive prompts: when a text argument is omitted, commands prompt on
  stdin (Go used `survey`; Rust reads a line from stdin).
