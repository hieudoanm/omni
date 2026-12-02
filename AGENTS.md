# AGENTS.md

- Technical reference for working in the Omni monorepo.
- The README explains what the project is.
- This file is the index; each package has its own conventions.

## Overview

- **Eight packages, one monorepo** — six native apps, a static web page, and editor extensions under `packages/extensions/`; no shared UI, no Electron. `packages/cli` is the shipped Rust CLI; `packages/cli.go` is the legacy Go implementation kept as the port reference (no longer built by CI or released).
- `pnpm` + Turborepo for Node workspaces (VS Code extension, web); Gradle for Android; Xcode for iOS.
- Root scripts delegate to per-package Makefiles: `format`, `lint`, `test`, `build`.
- CI uses per-platform runners: Ubuntu (Android, CLI). iOS builds locally via `xcodebuild` (not yet in CI).
- Rolling `latest` release on every push to `master`.

## Packages

| Package                      | Language   | Build                           | Format                       | Lint                  | Test                          |
| ---------------------------- | ---------- | ------------------------------- | ---------------------------- | --------------------- | ----------------------------- |
| `packages/mobile/android`    | Kotlin     | `./gradlew assembleDebug`       | `./gradlew spotlessApply`    | `./gradlew lintDebug` | `./gradlew testDebugUnitTest` |
| `packages/mobile/ios`        | Swift      | `xcodebuild -scheme Omni build` | `swiftformat Omni OmniTests` | `xcodebuild build`    | `xcodebuild test`             |
| `packages/cli.go`            | Go         | `go build`                      | `go fmt ./...`               | `go vet ./...`        | `go test ./...`               |
| `packages/cli`               | Rust       | `cargo build --release`         | `cargo fmt`                  | `cargo clippy`        | `cargo test`                  |
| `packages/extensions/vscode` | TypeScript | `vsce package`                  | `prettier --write`           | —                     | —                             |
| `packages/landing`           | TypeScript | `pnpm build`                    | `prettier --write`           | `eslint`              | —                             |

## Commands

```bash
pnpm install          # installs all workspace deps (vscode, web)
pnpm format           # turbo run format (all packages)
pnpm lint             # turbo run lint (all packages)
pnpm typecheck        # turbo run typecheck (web)
pnpm test             # turbo run test (all packages)
pnpm build            # turbo run build (all packages)
```

## Conventions

Per-package conventions (Android, iOS, CLI Rust/Go, extensions, web) live in
[`docs/packages.md`](docs/packages.md). Cross-cutting rules below.

## Design Baseline

`packages/landing` is the UI baseline for every package — a dark sci-fi HUD theme.

- **Palette** — bg `#020813`, surface `#0a1424` / `#0f1e33`, border `#14304a`,
  accent `#16dfff`, accent-2 `#8afaff`, accent-dim `#008cff`, text `#ededed`,
  muted `#7d93ad`. Tokens live in `packages/landing/src/app/globals.css`.
- **Typography** — Orbitron for display/title/label roles, DM Mono for body.
  Fonts are bundled locally (OFL): Android at
  `packages/mobile/android/app/src/main/res/font/{orbitron,dmmono_*}.ttf`,
  iOS copies at `packages/mobile/ios/Omni/Resources/Fonts/`.
- **Per package** — Android: `*/ui/theme/{Color,Theme}.kt`
  (identical HUD palette in omni/block/nfc, dark-first with light variant);
  CLI: ANSI-256 approximations in `packages/cli/src/tui/theme.rs` (Go reference: `cli.go/src/libs/theme/theme.go`);
  iOS:
  `Omni/Theme/{Palette,Typography,OmniTheme}.swift`.

## Rules

- **Per-package Makefiles** — root `pnpm` scripts delegate; never call Gradle/Swift/Go directly from root.
- **No shared UI code** — each platform owns its view layer.
- **Vendored, not linked** — external code copied in (Gemini client), not replaced.
- **Rolling `latest` only** — no version tags; CI force-updates `latest` release.
- **Keep diffs minimal** — don't reformat unrelated files.
- **Build outputs gitignored** — `build/`, `.build/`, `bin/`, `coverage/`, `dist/`, `.gradle/`, `.kotlin/`.

## Adding a CLI module

Go reference (`packages/cli.go`):

1. Create `src/cmd/<category>/<module>/cmd.go` with `cobra.Command`.
2. Add `service.go` for logic, `*_test.go` for tests.
3. Register in `src/cmd/root.go` `init()`.
4. Run `go mod tidy`, `go vet ./...`, `go test ./...`.

Rust port (`packages/cli`):

1. Create `src/<module>.rs` (or `src/<module>/` for modules with children) with a `clap::Args` struct + `run()`.
2. Register the variant in `src/cli.rs` `Command` enum + `dispatch()`.
3. Add `#[cfg(test)]` tests; run `cargo fmt`, `cargo clippy --all-targets -- -D warnings`, `cargo test`.

## CI artifacts

| Package | Artifact           | Path                                                   |
| ------- | ------------------ | ------------------------------------------------------ |
| Android | `app-debug.apk`    | `packages/mobile/android/app/build/outputs/apk/debug/` |
| CLI     | `omni-{os}-{arch}` | `packages/cli/bin/`                                    |
| Web     | GitHub Pages       | `packages/landing/out/`                                |

CLI and Android artifacts are uploaded to the `latest` release on master push; Web deploys to GitHub Pages.

## Gotchas

- **Android** — `ANDROID_HOME` must be set; `local.properties` is gitignored.
- **iOS** — must run on macOS with Xcode; Core NFC only works on physical devices (simulator builds but cannot scan).
- **CLI** — Rust cross-compile via `rustup target add` (Makefile handles it); `*-apple-darwin` targets link only on the macOS runner.
- **Turborepo** — `globalEnv` passes `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `JAVA_HOME` to tasks.

## Docs

- `docs/packages.md` — per-package conventions
- `docs/12-operations/android.md` — Android dev commands
- `packages/mobile/ios/Makefile` — iOS build/test commands (`make build`, `make test`)
- `packages/cli.go/docs/PACKAGING.md` — CLI release/packaging
- `packages/cli.go/docs/DOWNLOADS.md` — Download URLs for `latest`
- `.github/workflows/ci.yaml` — Full CI definition

## Validation

Per-package checks in `docs/packages.md`; root `pnpm lint`/`typecheck`/`test`
must pass for JS changes.
