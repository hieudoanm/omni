#!/usr/bin/env bash
# Install the agent harness binaries (`harness-agent`, `harness-tools`) via cargo.
set -euo pipefail
cd "$(dirname "$0")/.."
cargo install --path crates/open-harness-cli --locked --bin harness-agent --bin harness-tools
