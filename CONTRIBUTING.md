# Contributing to omni

Thanks for contributing to Omni, a mini-apps collection: a Next.js mini-apps
site plus a Rust CLI — one monorepo, one CI pipeline, one rolling `latest`
release.

## Read this first

[AGENTS.md](AGENTS.md) is the technical reference: per-package conventions,
root commands, CI artifacts, and gotchas. This file only covers the
contribution workflow.

## Repository layout

- `crates/omni-core` — shared Rust library (agent harness, toolbox tools, `omni` command modules); `crates/omni-cli` — thin binaries (`omni`, `hieudoanm`, `hieudoanm-tools`).
- `packages/landing` — Next.js mini-apps site (`/apps` store + `public/mini-apps/` static apps).

## Setup

```bash
git clone https://github.com/hieudoanm/omni.git
cd omni
pnpm install
```

Platform builds use per-package Makefiles (cargo for the Rust CLI). See the
root commands in AGENTS.md.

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
- The Rust CLI must stay a complete port of the Go reference: same commands,
  same `--json` flag, same history format.
- Releases are rolling `latest` only — no version tags.
- Keep diffs minimal; don't reformat unrelated files.

## License

By contributing, you agree that your contributions will be licensed under the
repository license in [`LICENSE`](LICENSE).
