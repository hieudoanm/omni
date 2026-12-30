# Contributing to open.harness

Thanks for contributing to open.harness, a mini-apps collection: a Next.js
mini-apps site plus a Rust CLI — one monorepo, one CI pipeline, one rolling
`latest` release.

## Read this first

[AGENTS.md](AGENTS.md) is the technical reference: per-package conventions, root
commands, CI artifacts, and gotchas. This file only covers the contribution
workflow.

## Repository layout

- `crates/open-harness-core` — shared Rust library (agent harness, toolbox
  tools, `harness` command modules); `crates/open-harness-cli` — thin binaries
  (`harness`, `harness-agent`, `harness-tools`).
- `packages/landing` — Next.js mini-apps site (`/apps` store).

## Setup

```bash
git clone https://github.com/hieudoanm/open.harness.git
cd open.harness
pnpm install
```

Platform builds use per-package Makefiles (cargo for the Rust CLI). See the root
commands in AGENTS.md.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Per-package checks run through the package Makefiles — never call
Gradle/Swift/Go directly from the root.

## Conventions

- Each platform owns its view layer — no shared UI code, no Electron.
- The Rust CLI keeps the command surface documented in
  `crates/open-harness-cli`: same commands, same `--json` flag, same history
  format.
- Releases are rolling `latest` only — no version tags.
- Keep diffs minimal; don't reformat unrelated files.

## License

By contributing, you agree that your contributions will be licensed under the
repository license in [`LICENSE`](LICENSE).
