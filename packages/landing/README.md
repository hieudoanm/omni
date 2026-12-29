# @open-harness/landing

Browser mini-apps collection for [open.harness](https://github.com/hieudoanm/open.harness),
deployed to GitHub Pages as a static export.

The site currently has two user-facing surfaces:

- `/` — project landing page linking to the web and CLI surfaces.
- `/apps` — mini-app store for the six current React mini-apps.

Mini-app routes live at `/apps/mini-apps/<tool>/`; their implementations live in
`src/components/routes/apps/mini-apps/` and are registered in
`src/components/routes/apps/data/apps.csv` (see that directory's `AGENTS.md`
for the data workflow).

## Commands

```bash
pnpm dev            # dev server
pnpm build          # static export -> out/
pnpm typecheck      # next typegen && tsc --noEmit
pnpm lint           # eslint
pnpm test           # vitest
pnpm test:coverage  # vitest with coverage thresholds
pnpm e2e:screenshots # refresh screenshots/ from the static export
```

Deployed at <https://hieudoanm.github.io/open.harness/> (`basePath: /open.harness` in
production).
