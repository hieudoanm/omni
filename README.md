# omni

[![CI](https://github.com/hieudoanm/omni/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/omni/actions/workflows/ci.yaml?branch=master) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `mini-apps`, `web`, `cli`, `rust`

**A collection of mini web apps plus a Rust CLI toolbox — one codebase.**

Omni is a mini-apps collection: 50+ browser mini-apps (calculators, converters, editors, trivia, utilities…) browsable from a J.A.R.V.I.S.-style app store, plus dependency-free static mini-apps under `/mini-apps/` — all deployed to GitHub Pages. Alongside it sits a Rust CLI (`omni`) with casino games, terminal mini-games, and Telegram bot tools. Both live in a single monorepo with a single CI pipeline and a single rolling `latest` release.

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

Rust implementation of the Omni CLI, built with Cargo + clap — the shipped `omni` binary (release artifacts and CI build from `crates/omni-cli`). All implementation lives in the `omni-core` library crate, which also backs the `hieudoanm` agent harness and `hieudoanm-tools` MCP server binaries (install via `scripts/install-harness.sh`).

Commands: `casino` (blackjack, poker, baccarat, slots, coin, dice, roulette — play commands are ratatui TUIs), `games` (anagram, reaction, recall, typerace, wordle), `telegram` (Bot API tools), and `version`.

**Stack:** Rust (stable), clap derive, ratatui/crossterm, ureq, serde/serde_json, Makefile targets (`format`/`lint`/`test`/`build`/`build-all`/`install`).

### Web (`packages/landing`)

Mini-apps collection deployed to GitHub Pages:

- **App store** — `/apps` browses 50+ mini-apps grouped into categories (calculator, converter, data-excel, developer, editors, trivia, utilities, …), driven by `src/components/routes/apps/data/apps.csv`.
- **Static mini-apps** — `public/mini-apps/` holds dependency-free HTML/CSS/JS apps (regex, currency converter, cron builder, lorem ipsum, screen recorder, …) served at `/mini-apps/<name>/` and registered as bookmark rows in the CSV.
- Next.js 16 App Router with static export (`output: "export"`), Tailwind CSS 4, Turbopack; J.A.R.V.I.S.-style interface with speech recognition word lists in `public/data/`.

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

`.github/workflows/ci.yaml` runs on every push/PR to `master`:

| Job                | Runner          | Steps                                                                                  |
| ------------------ | --------------- | -------------------------------------------------------------------------------------- |
| **cli-quality**    | `ubuntu-latest` | Rust → `cargo fmt --check` → `cargo clippy -D warnings` → `cargo test`                 |
| **cli**            | matrix          | linux/darwin × amd64/arm64 → `make build-all` → upload `omni-*`                        |
| **landing-build**  | `ubuntu-latest` | Node + pnpm → `pnpm install` → typecheck/lint/test/build → upload Pages artifact       |
| **release-latest** | `ubuntu-latest` | _on push to master_ → force-updates GitHub Release `latest` with the four CLI binaries |
| **landing-deploy** | `ubuntu-latest` | _on push to master_ → deploys `packages/landing/out` to GitHub Pages                   |

The `latest` release is the **single source of truth** for CLI downloads.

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
├── .github/workflows/ci.yaml     # Unified CI
├── turbo.json                    # Turborepo config
├── pnpm-workspace.yaml           # packages/**
├── package.json                  # Root scripts: format, lint, test, build
├── packages/
│   ├── cli/                      # Rust + clap
│   │   ├── src/                  # cli.rs + modules (games, casino, telegram)
│   │   ├── Makefile              # format/lint/test/build/build-all/install/clean
│   │   └── package.json          # @omni/cli
│   └── landing/                  # Next.js 16 mini-apps collection → GitHub Pages
│       ├── src/app/apps/         # /apps store + (products) mini-app routes
│       ├── src/components/routes/apps/data/apps.csv  # app/bookmark source of truth
│       ├── public/mini-apps/     # dependency-free static HTML/CSS/JS mini-apps
│       └── package.json          # @omni/landing
├── scripts/
│   ├── install.sh                # Install CLI from the latest release
│   └── install-local.sh          # Build from source and install locally
├── AGENTS.md                     # Technical reference
└── LICENSE                       # MIT
```

## Contributing

Each package owns its build, format, lint and test commands via per-package
Makefiles — root `pnpm` scripts delegate to them. See [`AGENTS.md`](AGENTS.md)
for per-package conventions and [`CONTRIBUTING.md`](CONTRIBUTING.md) for the
workflow.

## License

This project is licensed under the [MIT License](LICENSE).
