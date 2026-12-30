# open.harness

[![CI / Landing](https://github.com/hieudoanm/open.harness/actions/workflows/ci-landing.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/open.harness/actions/workflows/ci-landing.yaml?branch=master)
[![CI / CLI](https://github.com/hieudoanm/open.harness/actions/workflows/ci-cli.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/open.harness/actions/workflows/ci-cli.yaml?branch=master)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `mini-apps`, `web`, `cli`, `rust`

**A collection of mini web apps plus a Rust CLI toolbox — one codebase.**

open.harness is a mini-apps collection: six focused browser mini-apps browsable
from the `/apps` store and deployed to GitHub Pages. Alongside it sits the Rust
`harness` CLI with casino games, terminal mini-games, and Telegram bot tools.
Both live in a single monorepo with path-scoped CI workflows and a rolling
`latest` CLI release.

**Live demo:** <https://hieudoanm.github.io/open.harness/>

![open.harness demo](assets/demo/gif/demo.gif)

## Features

### CLI (`crates/open-harness-cli` + `crates/open-harness-core`)

Rust implementation of the open.harness CLI, built with Cargo + clap — the
shipped `harness` binary (release artifacts and CI build from
`crates/open-harness-cli`). All implementation lives in the `open-harness-core`
library crate, which also backs the `harness-agent` agent harness and
`harness-tools` MCP server binaries.

The agent harness includes streaming OpenAI-compatible and Anthropic providers,
parallel MCP tool calls, stdio and streamable-HTTP MCP clients, MCP resources
and prompts, permissions, sessions, compaction, sub-agents, lifecycle hooks,
evals, a REPL, a ratatui chat UI, and MCP stdio/HTTP serving.

Commands: `casino` (blackjack, poker, baccarat, slots, coin, dice, roulette —
play commands are ratatui TUIs), `games` (anagram, reaction, recall, typerace,
wordle), `telegram` (Bot API tools), and `version`.

**Stack:** Rust (stable), clap derive, ratatui/crossterm, ureq,
serde/serde_json, Makefile targets
(`format`/`lint`/`test`/`build`/`build-all`/`install`).

### Web (`packages/landing`)

Mini-apps collection deployed to GitHub Pages:

- **App store** — `/apps` browses six current mini-apps (text diff, UUID
  generation, regex testing, ZIP creation, quizzes, and a particle globe),
  driven by `src/components/routes/apps/data/apps.csv`.
- **Mini-app routes** — React implementations live in
  `src/components/routes/apps/mini-apps/` and are served at
  `/apps/mini-apps/<tool>/`.
- Next.js 16 App Router with static export (`output: "export"`), Tailwind CSS 4,
  DaisyUI 5, Turbopack, and Vitest coverage gates.

## Get Started

### Run locally

```sh
# Clone
git clone https://github.com/hieudoanm/open.harness.git
cd open.harness

# Install Node deps (web)
pnpm install

# CLI
cd crates/open-harness-cli
make build        # native binary at bin/harness
make build-all    # linux/darwin platforms at bin/harness-{os}-{arch}
```

### Quick test matrix

```sh
# From repo root
pnpm lint         # all workspace packages
pnpm typecheck    # web
pnpm test         # all workspace packages
pnpm build        # all workspace packages

# CLI (Rust)
cd crates/open-harness-cli && make all   # format + lint + test + build
```

## CI Pipeline

GitHub Actions is split into path-scoped workflows:

| Workflow          | Trigger                                | Jobs / artifacts                                                                    |
| ----------------- | -------------------------------------- | ----------------------------------------------------------------------------------- |
| `ci-landing.yaml` | landing/web-related pushes and PRs     | install → typecheck → lint → coverage tests → static build → Pages deploy on master |
| `ci-cli.yaml`     | Rust/CLI-related pushes and PRs        | `cargo fmt` → clippy → tests on every run; release binaries on master pushes        |
| `ci-release.yaml` | manual dispatch (default tag `latest`) | downloads CLI artifacts and force-updates the rolling release                       |

The rolling `latest` release is the single source of truth for CLI downloads;
use `scripts/release.sh` (or the workflow dispatch UI) to refresh it.

## Install CLI

```sh
# One-liner (auto-detects OS/arch, installs to ~/.local/bin)
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.harness/master/scripts/install.sh | bash

# Or build from source:
./scripts/install-local.sh          # CLI (+ web build if pnpm is present)

# Or download manually from the latest release:
# https://github.com/hieudoanm/open.harness/releases/tag/latest
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is licensed under the [MIT License](LICENSE).
