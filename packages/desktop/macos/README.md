# Omni

Lightweight menu-bar utility for monitoring RAM, CPU, storage and swap usage at a glance, with saved window-layout workspaces and a Homebrew applications manager.

## Overview

Omni is a small native macOS menu-bar utility that answers one question: _how much memory and storage am I using right now?_ A compact menu-bar indicator shows current usage, and clicking it opens a popover with **Resources** (CPU, memory, storage, swap, system info) and **Workspaces** tabs — the same sections are available in a full dashboard window (`⇧⌘D`), which also hosts the Applications Manager (installed apps, Homebrew discover/install/updates/services). Features already covered by the OpenDeck project — clipboard history, clock suite, network/port/IP inspection, battery monitoring, running-app lists — are intentionally not duplicated here.

## Features

- **RAM usage** — used / total and percentage, via native Mach VM APIs (`host_statistics64`), plus active/wired/compressed breakdown, swap, and memory pressure.
- **Storage usage** — used / total and percentage, via native Foundation filesystem APIs for the boot volume.
- **CPU usage** — load average and utilization via Mach processor APIs.
- **Menu bar** — compact indicators (e.g. `CPU 39%  Disk 83%`) readable without opening the popover; the metric set (CPU, Memory, Storage, Swap) is configurable, values follow the chosen display (percentage / value / used-over-total), and a metric turns orange or red once it crosses its usage threshold.
- **Popover** — reusable `ResourceMeter` progress bars for memory and storage.
- **Dashboard window** — the app's only window. `⇧⌘D` opens a `NavigationSplitView` whose sidebar lists the monitor sections (Resources, Workspaces) and the Applications Manager groups (Apps, Discover, Installed, Updates, Services). No tab strip: each section spreads its sub-sections into cards side by side. `⌘R` refreshes everything, `⇧⌘A` jumps to the Applications Manager, `⌘,` opens Settings. No Dock icon unless a window is open.
- **Workspaces** — save the current app set and window positions, then restore them with one click (requires Accessibility permission for capture/restore).
- **Applications Manager** — browse installed applications and manage Homebrew formulae: discover, install, updates, and services.
- **Launch at login** — via `SMAppService`.
- **Continuous refresh** — a single coordinated refresh (default ~1 s) driven by one shared refresh interval; it slows down while no surface is visible.
- **No special permissions** — basic monitoring requires none; Workspaces capture/restore is the only feature that asks for Accessibility.

## Technology

| Layer      | Technology                                            |
| ---------- | ----------------------------------------------------- |
| Language   | Swift 5.9+                                            |
| UI         | SwiftUI + AppKit menu bar                             |
| Memory     | Mach VM APIs (`host_statistics64`)                    |
| Storage    | Foundation volume capacity APIs                       |
| CPU        | Mach processor APIs                                   |
| Homebrew   | `Process` with explicit exec paths (no shell strings) |
| Workspaces | CGWindowList + Accessibility APIs                     |
| Build      | Xcode project (`xcodegen` + `xcodebuild`)             |
| Min macOS  | 13 Ventura                                            |

## Build

```bash
make build     # Release build via xcodebuild
make test      # Run unit tests
make app       # Assemble Omni.app bundle
make dev       # Build (debug) and launch
make clean     # Remove build artifacts
```

## Architecture

```txt
SystemMonitor → MemoryMonitor / DiskMonitor / CPUMonitor / SwapMonitor → observable state → SwiftUI menu bar / dashboard window
CGWindowList + AX → WorkspaceCaptureService / WorkspaceRestoreService → WorkspacesViewModel → SwiftUI Workspaces view
HomebrewService → BrewClient → HomebrewViewModel → SwiftUI Applications Manager
```

Monitoring logic is UI-independent and separated behind protocols, so calculations and parsing are unit-testable.

## Design system

Spacing, radius, colour, type, motion and surface geometry live in
`Omni/Views/Shared/DesignSystem/`, with the rules, patterns and
anti-patterns in [`07-ui-ux-design.md`](../../../docs/07-ui-ux-design/macos.md).
`DesignSystemTests` fails the build if a raw spacing, radius, opacity or
duration literal reappears in a view, so the tokens stay the source of truth.

## Documentation

Product spec lives in the repo-level docs: [`docs/`](../../../docs/README.md)

- [Architecture](../../../docs/04-architecture/macos.md)
- [Deployment](../../../docs/11-deployment/macos.md)
- [Operations & contributing](../../../docs/12-operations/macos.md)

## License

MIT — see [LICENSE](./LICENSE).
