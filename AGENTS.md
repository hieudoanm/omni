# AGENTS.md

- Technical reference for working in the Omni monorepo.
- The README explains what the project is.
- This file is the index; each package has its own conventions.

## Overview

- **Omni is a mini-apps collection** — `packages/landing` serves nine browser
  mini-apps through an `/apps` store backed by `apps.csv`; `crates/omni-core` is
  the shared Rust library (agent harness + `omni` command modules) and
  `crates/omni-cli` ships the `omni`, `hieudoanm`, and `hieudoanm-tools`
  binaries. Android, iOS, the Go CLI, the browser extension, the VS Code theme,
  and `docs/` were removed — see git history (`acf8a84`, `114a910`, `5d4dbec`).
- `pnpm` + Turborepo for Node workspaces (web).
- Root `pnpm` scripts run workspace tasks through Turborepo; the root Makefile
  wraps Cargo and landing build entry points.
- `ci-cli` validates the Rust workspace and builds release binaries on master;
  `ci-landing` validates and deploys the static web export.
- Rolling `latest` CLI release is refreshed by the manual `ci-release` workflow.

## Packages

| Package            | Language   | Build                      | Format             | Lint           | Test         |
| ------------------ | ---------- | -------------------------- | ------------------ | -------------- | ------------ |
| `crates/omni-core` | Rust       | `cargo build -p omni-core` | `cargo fmt --all`  | `cargo clippy` | `cargo test` |
| `crates/omni-cli`  | Rust       | `cargo build -p omni-cli`  | `cargo fmt --all`  | `cargo clippy` | `cargo test` |
| `packages/landing` | TypeScript | `pnpm build`               | `prettier --write` | `eslint`       | `pnpm test`  |

## Commands

```bash
make help              # list targets (build/test/lint/fmt/cli/landing/...)
make cli               # release omni binary -> crates/omni-cli/bin/omni
make cli-all           # cross-compile all release platforms
make landing           # static export -> packages/landing/out

pnpm install          # installs all workspace deps (web)
pnpm format           # turbo run format (all packages)
pnpm lint             # turbo run lint (all packages)
pnpm typecheck        # turbo run typecheck (web)
pnpm test             # turbo run test (all packages)
pnpm build            # turbo run build (all packages)
```

## Conventions

Per-package conventions live in each package's `AGENTS.md`
(`crates/omni-cli/AGENTS.md`, `packages/landing/AGENTS.md`). Cross-cutting rules
below.

## Design Baseline

`packages/landing` uses a neutral grayscale light/dark theme rather than a
separate accent palette.

- **Palette** — DaisyUI `omni-light` and `omni-dark` themes; tokens live in
  `packages/landing/src/app/globals.css` and are mostly grayscale `oklch`
  values.
- **Typography** — Inter for the landing UI and system monospace inside `/apps`.
  CLI casino screens use their own ANSI palette in
  `crates/omni-core/src/tui/theme.rs`.

## Rules

- **Root Makefile** — cargo/pnpm entry points live in `make` targets;
  per-package Makefiles (`crates/omni-cli/Makefile`) own package-specific
  builds.
- **No shared UI code** — each package owns its view layer.
- **Rolling `latest` only** — no version tags; `ci-release` force-updates the
  `latest` release when dispatched.
- **Keep diffs minimal** — don't reformat unrelated files.
- **Build outputs gitignored** — `build/`, `bin/`, `coverage/`, `dist/`,
  `.next/`, `out/`.

## Adding a CLI module

1. Create `src/<module>.rs` (or `src/<module>/` for modules with children) with
   a `clap::Args` struct + `run()`.
2. Register the variant in `src/cli.rs` `Command` enum + `dispatch()`.
3. Add `#[cfg(test)]` tests; run `cargo fmt`,
   `cargo clippy --all-targets -- -D warnings`, `cargo test`.

## CI artifacts

| Package | Artifact           | Path                    |
| ------- | ------------------ | ----------------------- |
| CLI     | `omni-{os}-{arch}` | `crates/omni-cli/bin/`  |
| Web     | GitHub Pages       | `packages/landing/out/` |

CLI binaries are uploaded as workflow artifacts on master pushes and copied into
the `latest` release when `ci-release` is dispatched; Web deploys to GitHub
Pages.

## Gotchas

- **CLI** — Rust cross-compile via `rustup target add` (Makefile handles it);
  `*-apple-darwin` targets link only on the macOS runner.

## Docs

- `.github/workflows/ci-landing.yaml` — web validation, build, and Pages
  deployment
- `.github/workflows/ci-cli.yaml` — Rust validation and CLI binary artifacts
- `.github/workflows/ci-release.yaml` — manual rolling-release refresh
- Per-package docs live in each package's `AGENTS.md`/`README.md`.

## Validation

Per-package checks in each package's `AGENTS.md`; root
`pnpm lint`/`typecheck`/`test` must pass for JS changes.
