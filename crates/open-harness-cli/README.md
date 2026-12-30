# harness CLI (Rust)

A personal CLI toolbox. The main `harness` binary is built with Cargo (the
legacy Go implementation was removed — see git history).

## Status

The utilitarian modules have been migrated out: `net`/`system`/`port`/`time`/
`calc`/`convert`/`crypto qrcode` moved to the
[open-deck server](https://github.com/hieudoanm/open.deck), and
`search`/`gh`/`docsify`/`data`/`file`/`pdf`/`image`/`video`/`web`/`crypto`/
`semver`/`doi`/`english`/`better`/`history`/`chess` now live in the
`open-harness-core` crate's `tools/` modules (`harness-tools` MCP server). What
remains in the `harness` command tree is the games and bots half:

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

## Agent harness MCP config

The `harness-agent` binary is the AI agent harness. It reads `./mcp.json` or
`~/.config/harness/mcp.json` by default (override with `--config`) and can use
both local stdio servers and remote streamable-HTTP servers:

```json
{
  "mcpServers": {
    "local-tools": {
      "command": "harness-tools"
    },
    "remote-agent": {
      "url": "http://127.0.0.1:8080/mcp",
      "headers": {
        "Authorization": "Bearer ${MCP_TOKEN}"
      }
    }
  },
  "enabledTools": ["local-tools__*"],
  "disabledTools": ["remote-agent__clear"]
}
```

HTTP servers must implement the MCP streamable-HTTP POST transport. The client
accepts either JSON responses or SSE-framed JSON-RPC responses, tracks
`mcp-session-id`, sends the negotiated `mcp-protocol-version`, and supports
custom headers. `${VAR}` references in header values are expanded from the
environment and missing variables fail fast. HTTP requests time out after
`MCP_HTTP_TIMEOUT_SECS` seconds (default: 600).

Expose this harness itself over HTTP with:

```bash
harness-agent serve --http 127.0.0.1:8080 --token "$MCP_TOKEN"
```

## MCP resources and prompts

Servers that declare the MCP `resources` or `prompts` capabilities are queried
during startup. List results are paginated, and resource templates are included
in resource metadata. The agent exposes these MCP primitives as built-in tools:

| Tool                      | Purpose                                                       |
| ------------------------- | ------------------------------------------------------------- |
| `harness__list_resources` | List resources and resource templates with server metadata    |
| `harness__read_resource`  | Read a resource by `uri`, with optional `server`              |
| `harness__list_prompts`   | List reusable prompts, arguments, and server metadata         |
| `harness__get_prompt`     | Render a prompt by `name`, `arguments`, and optional `server` |

The optional `server` argument disambiguates duplicate names/URIs across servers
and enables dynamic resource or prompt resolution when several servers support
the same capability. These tools go through the same permission and
lifecycle-hook checks as regular MCP tools.

## Lifecycle hooks

`harness.json` or `~/.config/harness/config.json` can run trusted local shell
commands before and after tool execution. Top-level hooks always apply; profile
hooks are appended when that profile is active:

```json
{
  "hooks": {
    "preToolUse": [
      {
        "match": "local-tools__run_command",
        "command": "./scripts/check-command",
        "timeoutSecs": 5,
        "required": true
      }
    ],
    "postToolUse": [
      {
        "match": "*",
        "command": "./scripts/audit-tool"
      }
    ]
  }
}
```

`match` is an exact tool name or a trailing-`*` prefix pattern. Hooks receive
one JSON object on stdin. Pre-tool input contains `hook` (`"preToolUse"`),
`tool`, `arguments`, and `cwd`; post-tool input uses `"postToolUse"` and
additionally contains `success`, `output`, `error`, and `durationMs`.

A pre-tool hook denies the call when it exits with code `2` (stderr/stdout is
the reason) or prints `{"decision":"deny","reason":"..."}` as its only stdout.
Other hook failures only warn unless `required` is true, in which case they also
deny. Pre-tool hooks run before permission prompts; post-tool hooks are
observational and cannot change the outcome. Use `--no-hooks` to disable all
configured hooks for a run.

Hook commands run through the system shell with the harness environment, so only
enable hooks from configuration you trust.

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
  This package's `src/bin/` holds the `harness`, `harness-agent`, and
  `harness-tools` binaries.
- `--json` / `-j` is a `global` arg on each module root, matching the Go
  persistent flag.
- Interactive prompts: when a text argument is omitted, commands prompt on stdin
  (Go used `survey`; Rust reads a line from stdin).
