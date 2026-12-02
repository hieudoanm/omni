# @omni/landing

Mini-apps collection for [Omni](https://github.com/hieudoanm/omni) — a
J.A.R.V.I.S.-style app store (`/apps`) plus mini-app routes, deployed to GitHub
Pages as a static export.

- **React mini-apps** — `src/app/apps/(products)/<category>/<tool>/`, registered
  in `src/components/routes/apps/data/apps.csv` (see that directory's
  `AGENTS.md` for the data workflow).
- **Static mini-apps** — dependency-free HTML/CSS/JS under
  `public/mini-apps/`, served at `/mini-apps/<name>/`.

## Commands

```bash
pnpm dev         # dev server
pnpm build       # static export -> out/
pnpm typecheck   # next typegen && tsc --noEmit
pnpm lint        # eslint
pnpm test        # vitest
```

Deployed at <https://hieudoanm.github.io/omni/> (`basePath: /omni` in
production).
