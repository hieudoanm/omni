# @open-harness/landing

Next.js 16 browser mini-apps collection in the open.harness monorepo with static export
enabled. The site is a landing page (`/`) plus a mini-app store
(`/apps`). All current mini-apps are React routes under
`src/app/apps/(products)/mini-apps/<tool>/` with implementations in
`src/components/routes/apps/mini-apps/`.

## Commands

```bash
pnpm dev           # Start dev server with Turbopack
pnpm build         # Build for production (static export to out/)
pnpm lint          # Run ESLint
pnpm typecheck     # next typegen && tsc --noEmit
pnpm test          # Run Vitest
pnpm test:coverage # Run Vitest with coverage thresholds
```

## Structure

- `src/app/` - App Router pages and special files
  - `page.tsx` - project landing page
  - `apps/` - `/apps` store + `(products)/mini-apps` routes
- `src/components/routes/apps/data/` - CSV source of truth, generated JSON, and icon mapping for the app store
- `public/` - static assets, icons, manifest, service worker, and Open Graph image
- `next.config.ts` - Next.js config with `output: "export"` and Turbopack settings

## Conventions

- Output mode: Static export (`output: "export"`)
- Uses Tailwind CSS v4 + DaisyUI v5
- TypeScript strict mode
- Tests use Vitest + Testing Library
- Turbopack enabled for dev and build

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Validation

`pnpm typecheck` + `pnpm lint` + `pnpm test:coverage` + `pnpm build` (static
export must produce `out/`). Coverage thresholds are enforced in
`vitest.config.ts`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
