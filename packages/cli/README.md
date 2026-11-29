# Omni CLI (Rust)

A personal CLI toolbox — Rust port of the Go implementation in
[`packages/cli.go`](../cli.go). Single `omni` binary built with Cargo.

## Status

Phased port. Currently implemented:

- `version` — print version (`OMNI_VERSION` env or `date-sha` from build.rs)
- `history` — `list`, `search`, `clear`, `stats` (`~/.omni/history.jsonl`)
- `completion` — bash/zsh/fish scripts via `clap_complete`
- `english` — `define` dictionary lookup
- `semver` — `validate`, `compare`, `sort`, plus root `--bump`/`--range`
- `doi` — `fetch`, `cite`, `ref`, `validate` (Crossref metadata, APA output)
- `write` — `summarize`, `grammar`, `rewrite`, `translate` (OpenRouter)
- `openapi` — `validate`, `openapi2postman` (JSON/YAML specs)
- `mcp` — `serve`: JSON-RPC 2.0 MCP server over stdio exposing all ported
  commands as tools
- `better` — `du`, `env`, `find`, `ls`, `ps`, `psaux`, `which`
- `data` — `archive`, `csv`, `ebook`, `excel` (`info`/`to-csv`/`to-json`),
  `json`, `split`, `yml`
- `search` — `files`, `text`, `code`, `web` (DuckDuckGo lite)
- `file` — `checksum`, `chmod`, `count`, `duplicates`, `edit`, `grep`,
  `head`, `read`, `size`, `stats`, `tail`, `type`, `write`
- `video` — `compress`, `convert`, `extract-audio`, `mute`, `resize`,
  `subtitles`, `to-gif`, `to-mp3`, `trim` (ffmpeg)
- `colors` — `hex`, `rgb`, `hcl`, `oklch`, `palette`, `random`,
  `figma` (`list`/`name`/`hex`/`palettes`)
- `gh` — `coc`, `ignore`, `languages`, `license`, `og`
- `docsify` — `cobra`, `obsidian`, `scan`, `tree`
- `crypto` — `hash`, `jwt` (`encode`/`decode`), `keygen`, `passwd`,
  `uuid`, `totp`, `encrypt`, `decrypt`,
  `barcode` (`encode`/`decode`)
- `casino` — `blackjack` (`cheatsheet`/`count`/`play`), `poker`
  (`odds`/`play`), `baccarat` (`play`/`strategy`), `slots`, `coin`,
  `dice`, `roulette` (play commands auto-play; Go used Bubble Tea TUIs)

- `image` — `background`, `blur`, `border`, `collage`, `combine`,
  `compress`, `convert`, `crop`, `dominant`, `flip`, `grayscale`,
  `icons`, `info`, `pixelate`, `resize`, `round`, `sharpen`, `split`,
  `text` (bitmap font overlay, dominant colours, all fit modes)
- `web` — `shopify detect`, `simplify` (`md`/`csv`/`images`),
  `snapshot` (headless Chrome screenshots), `weather` (wttr.in),
  `youtube` (`fetch`/`thumbnails`)
- `openrouter` — `models`, `status`, `serve` (local chat API),
  `hook` (Telegram webhook + ngrok), `code` (agentic REPL with tool approval)
- `games` — `anagram`, `reaction`, `recall`, `typerace`, `wordle`
- `chess` — `elo`, `chess960`, `fen`, `pgn`, `play`, `setup`, `lichess`, `com`
- `telegram` — `bot`, `callback`, `chat`, `contact`, `dice`, `forum`, `game`, `gift`, `inline`, `invoice`, `location`, `message`, `poll`, `sticker`, `venue`, `webhook`
  (interactive stdin prompts; `wordle --json` emits the result)
- `gemini` — `code` REPL with model switching (Go used a Bubble Tea TUI)
- `pdf` — `add-numbers`, `annotate`, `combine` (merge/split), `convert`
  (from-images/to-images), `create`, `crop`, `delete`, `edit`
  (compress/redact/rotate/watermark), `extract` (images/text),
  `inspect` (info/metadata), `maintain` (ocr/repair), `rearrange`,
  `security` (encrypt/decrypt) — lopdf for manipulation, hayro for
  rasterisation, tesseract for OCR

All remaining Go modules are ported. The `convert`, `port`, `calc`, `time`,
`system`, and `net` modules were removed — their functionality moved to the
[open-deck server](https://github.com/hieudoanm/open.deck) (`/net/*`,
`/ports/*`, `/system/*` endpoints) or is covered by the OpenDeck clients
(clock/calc/converter widgets). `crypto qrcode` was likewise dropped.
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
- Every command is tracked to `~/.omni/history.jsonl` except `help`,
  `completion`, `history`, and `mcp` (same exclusions as the Go CLI).
- Interactive prompts: when a text argument is omitted, commands prompt on
  stdin (Go used `survey`; Rust reads a line from stdin).
