# Omni — latest build

Omni is a mini-apps collection plus a Rust CLI toolbox — the web apps deploy
to GitHub Pages and the CLI ships as platform binaries from this release.

The landing site serves 50+ browser mini-apps (an `/apps` store backed by
`apps.csv`, plus dependency-free static apps in `public/mini-apps/`). The Rust
CLI (`crates/omni-cli`) ships the `omni`, `hieudoanm`, and `hieudoanm-tools`
binaries, backed by `crates/omni-core` — a shared Rust library (agent harness
plus `omni` command modules).

## Download

### CLI binaries

| Platform      | Asset                    |
| ------------- | ------------------------ |
| Linux amd64   | `omni-linux-amd64`       |
| Linux arm64   | `omni-linux-arm64`       |
| macOS amd64   | `omni-darwin-amd64`      |
| macOS arm64   | `omni-darwin-arm64`      |
| Windows amd64 | `omni-windows-amd64.exe` |
| Windows arm64 | `omni-windows-arm64.exe` |

Or install everything at once:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/omni/master/scripts/install.sh | bash
```

### Web

<https://hieudoanm.github.io/omni/> — static export of `packages/landing`.

## Quick start

```sh
# CLI
omni --help
omni modules list

# Web
open https://hieudoanm.github.io/omni/apps
```

## Build from source

```bash
git clone https://github.com/hieudoanm/omni
cd omni
pnpm install
make cli          # release omni binary -> crates/omni-cli/bin/omni
make landing      # static export -> packages/landing/out/
```

Or per-package:

```bash
cargo build -p omni-cli
cargo build -p omni-core
pnpm --filter @omni/landing build
```

## Documentation

- [README](https://github.com/hieudoanm/omni#readme)
- [CLI package](https://github.com/hieudoanm/omni/tree/master/crates/omni-cli)
- [Landing package](https://github.com/hieudoanm/omni/tree/master/packages/landing)
- [Core library](https://github.com/hieudoanm/omni/tree/master/crates/omni-core)

## Contributing

- Conventional Commits (commitlint) via git hooks
- `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`
- `make cli`, `make cli-all`, `make landing` for releases
- Keep diffs minimal — don't reformat unrelated files
