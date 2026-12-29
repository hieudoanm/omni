#!/usr/bin/env bash
#
# Install open.harness from the rolling "latest" GitHub release.
#
# Downloads the prebuilt CLI binary for this machine:
#   - CLI binary -> $INSTALL_DIR/harness   (linux/darwin, amd64/arm64)
#
# Usage:
#   ./scripts/install.sh
#
# Env: REPO, INSTALL_DIR.

set -euo pipefail

REPO="${REPO:-hieudoanm/open.harness}"
RELEASE="${RELEASE:-latest}"
INSTALL_DIR="${INSTALL_DIR:-$HOME/.local/bin}"
BASE_URL="https://github.com/$REPO/releases/download/$RELEASE"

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

# --- platform detection ----------------------------------------------------
OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="$(uname -m)"

case "$ARCH" in
  x86_64|amd64) ARCH="amd64" ;;
  aarch64|arm64) ARCH="arm64" ;;
  *) err "Unsupported architecture: $ARCH"; exit 1 ;;
esac

case "$OS" in
  linux|darwin) ;;
  mingw*|msys*|cygwin*|windows*) OS="windows" ;;
  *) err "Unsupported OS: $OS"; exit 1 ;;
esac

EXT=""
[ "$OS" = "windows" ] && EXT=".exe"

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  sed -n '2,14p' "$0"
  exit 0
fi

tmp="$(mktemp "${TMPDIR:-/tmp}/harness.XXXXXX")"
trap 'rm -f "$tmp"' EXIT

log info "Installing harness CLI from $REPO@$RELEASE ($OS/$ARCH)"
log info "Downloading harness-$OS-$ARCH$EXT"
curl -fsSL --connect-timeout 10 --max-time 300 \
  "$BASE_URL/harness-$OS-$ARCH$EXT" -o "$tmp"
chmod +x "$tmp"
mkdir -p "$INSTALL_DIR"
mv "$tmp" "$INSTALL_DIR/harness$EXT"
trap - EXIT

log ok "CLI installed to $INSTALL_DIR/harness$EXT"
if [[ ":$PATH:" != *":$INSTALL_DIR:"* ]]; then
  log warn "Add it to your PATH: export PATH=\"$INSTALL_DIR:\$PATH\""
fi
log step "Try: harness version"
log ok "Done."
