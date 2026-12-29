# harness CLI (Rust)

A personal CLI toolbox. The main `harness` binary is built with Cargo (the
legacy Go implementation was removed — see git history).

## Status

The utilitarian modules have been migrated out: `net`/`system`/`port`/`time`/
`calc`/`convert`/`crypto qrcode` moved to the
[open-deck server](https://github.com/hieudoanm/open.deck), and
`search`/`gh`/`docsify`/`data`/`file`/`pdf`/`image`/`video`/`web`/`crypto`/
`semver`/`doi`/`english`/`better`/`history`/`chess` now live in the
`open-harness-core` crate's `tools/` modules (`hieudoanm-tools` MCP server).
What remains in the `harness` command tree is the games and bots half:

- `version` — print version (`OPEN_HARNESS_VERSION` env or `date-sha` from
  build.rs)
- `casino` — `blackjack` (`cheatsheet`/`count`/`play`), `poker` (`odds`/`play`),
  `baccarat` (`play`/`strategy`), `slots`, `coin`, `dice`, `roulette` (play
  commands auto-play; Go used Bubble Tea TUIs)
- `games` — `anagram`, `reaction`, `recall`, `typerace`, `wordle` (interactive
  stdin prompts; `wordle --json` emits the result)
- `telegram` — `bot`, `callback`, `chat`, `contact`, `dice`, `forum`, `game`,
  `gift`, `inline`, `invoice`, `location`, `message`, `poll`, `sticker`,
  `venue`, `webhook`

See `AGENTS.md` for the status table.

## Commands

```bash
make build      # release build -> bin/harness
make build-all  # cross-compile linux/darwin x86_64/arm64 into bin/
make test       # cargo test
make lint       # cargo clippy --all-targets -- -D warnings
make format     # cargo fmt
make install    # install to ~/bin/harness
make clean      # remove bin/ + cargo clean -p open-harness-cli -p open-harness-core
```

Version is injected at build time:
`OPEN_HARNESS_VERSION=<date>-<sha> make build`, or computed automatically by
`build.rs` (`YYYY.MM.DD.HH.MM.SS-<short-sha>`).

## Conventions

- clap (derive) command tree in `../open-harness-core/src/cli.rs`; each module
  mirrors the Go `src/cmd/<module>` layout under `../open-harness-core/src/`.
  This package's `src/bin/` holds the `harness`, `hieudoanm`, and
  `hieudoanm-tools` binaries.
- `--json` / `-j` is a `global` arg on each module root, matching the Go
  persistent flag.
- Interactive prompts: when a text argument is omitted, commands prompt on stdin
  (Go used `survey`; Rust reads a line from stdin).
