# open.harness — mini-apps collection (Rust CLI + Next.js landing)
# Common tasks: make help

CARGO ?= cargo

.PHONY: help all build release cli cli-all test lint clippy fmt fmt-check \
        landing dev clean install

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'

all: fmt-check clippy test build ## format check + clippy + tests + build

build: ## Debug build (workspace)
	$(CARGO) build --workspace

release: ## Release build (workspace)
	$(CARGO) build --workspace --release

cli: ## Release build of the harness CLI -> crates/open-harness-cli/bin/harness
	$(MAKE) -C crates/open-harness-cli build

cli-all: ## Cross-compile CLI for all release platforms -> crates/open-harness-cli/bin/
	$(MAKE) -C crates/open-harness-cli build-all

test: ## Run workspace tests
	$(CARGO) test --workspace

lint: clippy ## Alias for clippy

clippy: ## Clippy with warnings denied
	$(CARGO) clippy --workspace --all-targets -- -D warnings

fmt: ## Format all Rust code
	$(CARGO) fmt --all

fmt-check: ## Verify formatting (CI check)
	$(CARGO) fmt --all -- --check

landing: ## Build the landing site (Next.js static export) -> packages/landing/out
	pnpm -C packages/landing install --frozen-lockfile
	pnpm -C packages/landing build

dev: ## Landing dev server via turbo
	pnpm dev

install: cli ## Build and install harness to ~/.local/bin (see crates/open-harness-cli Makefile)
	$(MAKE) -C crates/open-harness-cli install

clean: ## Remove build artifacts
	$(CARGO) clean
	rm -rf packages/landing/out packages/landing/.next
