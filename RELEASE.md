# open.harness — latest build

open.harness is a mini-apps collection plus a Rust CLI toolbox — the web apps
deploy to GitHub Pages and the CLI ships as platform binaries from this release.

The landing site serves six browser mini-apps through an `/apps` store backed by
`apps.csv`. The Rust CLI (`crates/open-harness-cli`) ships the main `harness`
binary, backed by `crates/open-harness-core` — a shared Rust library that also
contains the agent harness and MCP toolbox used by the `harness-agent` and
`harness-tools` binaries.

## Download

### CLI binaries

| Platform      | Asset                       |
| ------------- | --------------------------- |
| Linux amd64   | `harness-linux-amd64`       |
| Linux arm64   | `harness-linux-arm64`       |
| macOS amd64   | `harness-darwin-amd64`      |
| macOS arm64   | `harness-darwin-arm64`      |
| Windows amd64 | `harness-windows-amd64.exe` |
| Windows arm64 | `harness-windows-arm64.exe` |

Or install the CLI for the current machine:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.harness/master/scripts/install.sh | bash
```

### Web

<https://hieudoanm.github.io/open.harness/> — static export of
`packages/landing`.

## Quick start

```sh
# CLI
harness --help
harness casino --help
harness games --help

# Web
open https://hieudoanm.github.io/open.harness/apps
```

## Build from source

```bash
git clone https://github.com/hieudoanm/open.harness
cd open.harness
pnpm install
make cli          # release harness binary -> crates/open-harness-cli/bin/harness
make landing      # static export -> packages/landing/out/
```

Or per-package:

```bash
cargo build -p open-harness-cli
cargo build -p open-harness-core
pnpm --filter @open-harness/landing build
```

## Documentation

- [README](https://github.com/hieudoanm/open.harness#readme)
- [CLI package](https://github.com/hieudoanm/open.harness/tree/master/crates/open-harness-cli)
- [Landing package](https://github.com/hieudoanm/open.harness/tree/master/packages/landing)
- [Core library](https://github.com/hieudoanm/open.harness/tree/master/crates/open-harness-core)

## Contributing

- Conventional Commits (commitlint) via git hooks
- `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`
- `make cli`, `make cli-all`, `make landing` for releases
- Keep diffs minimal — don't reformat unrelated files
