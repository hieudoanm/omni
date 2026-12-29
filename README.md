# omni

[![CI / Landing](https://github.com/hieudoanm/omni/actions/workflows/ci-landing.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/omni/actions/workflows/ci-landing.yaml?branch=master)
[![CI / CLI](https://github.com/hieudoanm/omni/actions/workflows/ci-cli.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/omni/actions/workflows/ci-cli.yaml?branch=master)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `mini-apps`, `web`, `cli`, `rust`

**A collection of mini web apps plus a Rust CLI toolbox — one codebase.**

Omni is a mini-apps collection: nine focused browser mini-apps browsable from
the `/apps` store and deployed to GitHub Pages. Alongside it sits a Rust CLI
(`omni`) with casino games, terminal mini-games, and Telegram bot tools. Both
live in a single monorepo with path-scoped CI workflows and a rolling `latest`
CLI release.

**Live demo:** <https://hieudoanm.github.io/omni/>

![omni demo](assets/demo/gif/demo.gif)

## Table of Contents

- [omni](#omni)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
    - [CLI (`crates/omni-cli`)](#cli-cratesomni-cli)
    - [Web (`packages/landing`)](#web-packageslanding)
  - [Get Started](#get-started)
    - [Prerequisites](#prerequisites)
    - [Run locally](#run-locally)
    - [Quick test matrix](#quick-test-matrix)
  - [CI Pipeline](#ci-pipeline)
  - [Install CLI](#install-cli)
  - [Project Structure](#project-structure)
  - [Contributing](#contributing)
  - [License](#license)

## Features

### CLI (`crates/omni-cli` + `crates/omni-core`)

Rust implementation of the Omni CLI, built with Cargo + clap — the shipped
`omni` binary (release artifacts and CI build from `crates/omni-cli`). All
implementation lives in the `omni-core` library crate, which also backs the
`hieudoanm` agent harness and `hieudoanm-tools` MCP server binaries (install via
`scripts/install-harness.sh`).

Commands: `casino` (blackjack, poker, baccarat, slots, coin, dice, roulette —
play commands are ratatui TUIs), `games` (anagram, reaction, recall, typerace,
wordle), `telegram` (Bot API tools), and `version`.

**Stack:** Rust (stable), clap derive, ratatui/crossterm, ureq,
serde/serde_json, Makefile targets
(`format`/`lint`/`test`/`build`/`build-all`/`install`).

### Web (`packages/landing`)

Mini-apps collection deployed to GitHub Pages:

- **App store** — `/apps` browses nine current mini-apps (text diff, UUID
  generation, manifest editing, regex testing, ZIP creation, quizzes, a
  wake-lock utility, a particle globe, and a project-idea generator), driven by
  `src/components/routes/apps/data/apps.csv`.
- **Mini-app routes** — React implementations live in
  `src/components/routes/apps/mini-apps/` and are served at
  `/apps/mini-apps/<tool>/`.
- Next.js 16 App Router with static export (`output: "export"`), Tailwind CSS 4,
  DaisyUI 5, Turbopack, and Vitest coverage gates.

## Get Started

### Prerequisites

| Tool    | Version                                      |
| ------- | -------------------------------------------- |
| Node.js | 26 (see `.node-version` / `.nvmrc`)          |
| pnpm    | 12                                           |
| Rust    | stable                                       |
| Zig     | for CLI cross-compilation (`make build-all`) |

### Run locally

```sh
# Clone
git clone https://github.com/hieudoanm/omni.git
cd omni

# Install Node deps (web)
pnpm install

# CLI
cd crates/omni-cli
make build        # native binary at bin/omni
make build-all    # all 4 platforms at bin/omni-{os}-{arch}
```

### Quick test matrix

```sh
# From repo root
pnpm lint         # all workspace packages
pnpm typecheck    # web
pnpm test         # all workspace packages
pnpm build        # all workspace packages

# CLI (Rust)
cd crates/omni-cli && make all   # format + lint + test + build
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
curl -fsSL https://raw.githubusercontent.com/hieudoanm/omni/master/scripts/install.sh | bash

# Or build from source:
./scripts/install-local.sh          # CLI (+ web build if pnpm is present)

# Or download manually from the latest release:
# https://github.com/hieudoanm/omni/releases/tag/latest
```

## Project Structure

```text
omni/
├── .github/workflows/            # Landing, CLI, and release workflows
├── turbo.json                    # Turborepo config
├── pnpm-workspace.yaml           # packages/**
├── package.json                  # Root scripts: format, lint, test, build
├── crates/
│   ├── omni-core/                # agent harness, MCP tools, CLI command modules
│   └── omni-cli/                 # `omni` binary + hieudoanm agent/tools (Rust + clap)
├── packages/
│   └── landing/                  # Next.js 16 mini-apps collection → GitHub Pages
│       ├── src/app/apps/         # /apps store + (products)/mini-apps routes
│       ├── src/components/routes/apps/data/apps.csv  # app-store source of truth
│       └── package.json          # @omni/landing
├── scripts/
│   ├── install.sh                # Install CLI from the latest release
│   └── install-local.sh          # Build from source and install locally
├── AGENTS.md                     # Technical reference
└── LICENSE                       # MIT
```

## Contributing

The Rust crates use Cargo through their Makefiles, while the landing package
uses `pnpm` scripts through Turborepo. See [`AGENTS.md`](AGENTS.md) for
per-package conventions and [`CONTRIBUTING.md`](CONTRIBUTING.md) for the
workflow.

## License

This project is licensed under the [MIT License](LICENSE).
