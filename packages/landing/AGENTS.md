# @omni/landing

Next.js 16 mini-apps collection in the Omni monorepo with static export
enabled. The site is an app store (`/apps`) plus mini-app routes: React apps
under `src/app/apps/(products)/<category>/<tool>/` and dependency-free static
HTML/CSS/JS apps under `public/mini-apps/<name>/` served at `/mini-apps/`.

## Commands

```bash
pnpm dev      # Start dev server with Turbopack
pnpm build    # Build for production (static export to out/)
pnpm start    # Start production server
pnpm lint     # Run ESLint
pnpm typecheck # Run TypeScript type checking
```

## Structure

- `src/app/` - App Router pages and special files
  - `page.tsx` - home / app-store index
  - `apps/` - `/apps` store + `(products)` mini-app categories
- `public/` - Static assets
  - `data/` - Word lists for J.A.R.V.I.S. speech recognition
  - `mini-apps/` - dependency-free static mini-apps (plain HTML/CSS/JS, no build step); registered as bookmark rows in `src/components/routes/apps/data/apps.csv` — see `src/components/routes/apps/AGENTS.md` for the data workflow
- `next.config.ts` - Next.js config with `output: "export"` and Turbopack settings

## Conventions

- Output mode: Static export (`output: "export"`)
- Uses Tailwind CSS v4
- TypeScript strict mode
- Turbopack enabled for dev and build

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Validation

`pnpm typecheck` + `pnpm lint` + `pnpm build` (static export must produce
`out/`).

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
