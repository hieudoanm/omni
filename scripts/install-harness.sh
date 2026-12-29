#!/usr/bin/env bash
# Install the agent harness binaries (`hieudoanm`, `hieudoanm-tools`) via cargo.
set -euo pipefail
cd "$(dirname "$0")/.."
cargo install --path crates/open-harness-cli --locked --bin hieudoanm --bin hieudoanm-tools
