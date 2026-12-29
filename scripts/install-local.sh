#!/usr/bin/env bash
#
# Build open.harness from source and install it locally.
#
# What gets built/installed depends on the toolchains available:
#   - CLI -> make build in crates/open-harness-cli (Rust), binary -> $INSTALL_DIR/harness
#   - Web -> pnpm build in packages/landing, prints the static export path
#
# Usage:
#   ./scripts/install-local.sh [--cli] [--web]
#
# With no flags every component whose toolchain is present is built.
# Env: INSTALL_DIR (default ~/.local/bin).
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
INSTALL_DIR="${INSTALL_DIR:-$HOME/.local/bin}"

# --- logging ---------------------------------------------------------------
if [[ -t 1 ]]; then
  C_RESET=$'\e[0m'; C_DIM=$'\e[2m'
  C_CYAN=$'\e[36m'; C_GREEN=$'\e[32m'; C_YELLOW=$'\e[33m'; C_RED=$'\e[31m'
else
  C_RESET=''; C_DIM=''; C_CYAN=''; C_GREEN=''; C_YELLOW=''; C_RED=''
fi

log() {
  local level="$1"; shift
  local color label
  case "$level" in
    ok)    color="$C_GREEN";  label=" OK " ;;
    info)  color="$C_CYAN";   label="INFO" ;;
    warn)  color="$C_YELLOW"; label="WARN" ;;
    error) color="$C_RED";    label="ERR " ;;
    step)  color="$C_DIM";    label="    " ;;
  esac
  printf '%s[%s]%s %s[%s]%s %s\n' \
    "$C_DIM" "$(date +%H:%M:%S)" "$C_RESET" \
    "$color" "$label" "$C_RESET" "$*"
}

err() { log error "$@" >&2; }

have_cargo() { command -v cargo >/dev/null 2>&1; }
have_pnpm()  { command -v pnpm  >/dev/null 2>&1; }

want_cli=true
want_web=true

if [[ $# -gt 0 ]]; then
  want_cli=false; want_web=false
  for arg in "$@"; do
    case "$arg" in
      --cli) want_cli=true ;;
      --web) want_web=true ;;
      -h|--help)
        awk 'NR>1 && /^#/{print; next} NR>1{exit}' "$0"
        exit 0
        ;;
      *) err "Unknown flag: $arg"; exit 1 ;;
    esac
  done
fi

install_cli() {
  have_cargo || { log warn "cli: skipped (cargo not found)"; return; }
  log info "cli: building"
  make -C "$ROOT/crates/open-harness-cli" build
  mkdir -p "$INSTALL_DIR"
  cp "$ROOT/crates/open-harness-cli/bin/harness" "$INSTALL_DIR/harness"
  chmod +x "$INSTALL_DIR/harness"
  log ok "CLI installed to $INSTALL_DIR/harness"
  if [[ ":$PATH:" != *":$INSTALL_DIR:"* ]]; then
    log warn "Add it to your PATH: export PATH=\"$INSTALL_DIR:\$PATH\""
  fi
}

install_web() {
  have_pnpm || { log warn "web: skipped (pnpm not found)"; return; }
  log info "web: building static export"
  (cd "$ROOT/packages/landing" && pnpm install --frozen-lockfile && pnpm build)
  log ok "Static export at $ROOT/packages/landing/out"
}

log info "Building open.harness from source ($ROOT)"

if $want_cli; then install_cli; fi
if $want_web; then install_web; fi

log ok "Done."
