# macOS Features (`packages/desktop/macos`)

A native menu-bar utility and dashboard app. The menu-bar popover covers two tabs (Resources, Workspaces); `⇧⌘D` opens a resizable dashboard window that shares the same view models. Resources is the default tab. Features already covered by the OpenDeck project — clipboard history, clock suite, network/port/IP inspection, battery monitoring, running-app lists, and the applications/Homebrew manager — are intentionally not duplicated here.

## Menu Bar

- Compact indicator (e.g. `RAM 39%   Disk 83%`) — configurable metric set (CPU, Memory, Storage, Swap) and display style (Percentages / Values / Used-Total), persisted in Settings.
- SF Symbols instead of emoji; monospaced digits keep the item width stable.
- Click opens a native popover; threshold tinting (orange ≥ 70%, red ≥ 90%).
- Single shared Settings / Quit footer.

## Resources

- **Memory** — used / total (`12.4 / 32 GB`) via Mach `host_statistics64`; defined metric: active + wired + compressed. Breakdown: active / wired / compressed; availability: cached / inactive / free. Memory pressure from the kernel (`Normal` / `Warning` / `Critical`).
- **Storage** — used / total (`412 / 494 GB`) via Foundation `URLResourceValue` keys; free and purgeable amounts. Boot volume (`/`) only.
- **CPU & System** — aggregate load percentage (delta of per-CPU tick counters) and load average 1/5/15 min. Swap used / total. Footer: chip (`hw.model`), core count, uptime.
- Progress bars tinted by usage threshold.

## Workspaces

- Save on-screen window layouts per display; restore launches missing apps in parallel and places windows via Accessibility (AX) APIs; multi-monitor with primary-display fallback.
- Stored at `~/Library/Application Support/Workspaces/workspaces.json`; Accessibility permission gated with an in-tab Grant banner.

## Dashboard & Navigation

- `NavigationSplitView` sidebar with a shared `SearchField`; `ContentLayout` switches panel vs window presentation.
- Global refresh `⌘R`; settings `⌘,`; launch at login via `SMAppService`.

## Design & UX

- Design system in `Omni/Views/Shared/DesignSystem/` — spacing, radius, palette, typography, motion, surface metrics; `DesignSystemTests` fails the build on raw literals.
- Semantic system colours only; Light/Dark Mode, increased transparency, Reduce Motion.
- Accessibility: labels on icon-only controls, combined VoiceOver labels, `Unable to read` error states (never `0 GB`).
- Snapshot tests via `ImageRenderer` + `assertSnapshot`.

**Tech Stack:** Swift, SwiftUI, Xcode project (`OmniCore` framework + `Omni` app targets via xcodegen), Swift Testing, `swiftformat`; no third-party runtime dependencies.

See also: [macOS — UI/UX Design](../07-ui-ux-design/macos.md) · [macOS — Architecture](../04-architecture/macos.md) · [macOS — Operations](../12-operations/macos.md)
