# AGENTS.md — packages/extensions/vscode

`@omni/vscode` — VS Code extension manifest in `package.json`
(`contributes.themes`); theme-only, no `main`/activation code. Single
"Nothing-inspired" dark theme JSON at `themes/nothing.json`, icons in
`icons/`.

## Commands

```bash
pnpm install
pnpm package          # vsce package → build/nothing-vscode-theme-0.0.1.vsix
pnpm format:check
```

## Conventions

- Theme-only extension — no activation code; keep `contributes.themes` in
  sync with `themes/nothing.json`.
- Format with `prettier --write`; there are no lint/typecheck/test scripts.

## Validation

`pnpm package` produces the `.vsix`; `format:check` clean.
