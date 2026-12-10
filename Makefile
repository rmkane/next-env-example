.DEFAULT_GOAL := help

BOLD := \033[1m
CYAN := \033[36m
YELLOW := \033[33m
RESET := \033[0m

APP := next-app
PNPM := pnpm --dir $(APP)
COMPOSE_DEV := docker compose -f compose.dev.yaml
COMPOSE_PROD := docker compose -f compose.yaml

# `help` prints each `##@ Section` line as a heading, followed by the targets
# below it that have a `## description`.

##@ General

.PHONY: help
help: ## Show this help message
	@awk 'BEGIN { FS = ":.*## " } \
		/^##@ / { printf "\n$(BOLD)%s$(RESET)\n", substr($$0, 5); next } \
		/^[a-zA-Z0-9_-]+:.*## / { printf "  $(CYAN)%-15s$(RESET) $(YELLOW)%s$(RESET)\n", $$1, $$2 } \
	' $(MAKEFILE_LIST)

##@ Setup

$(APP)/.env:
	cp $(APP)/.env.example $@

.PHONY: install
install: ## Install dependencies
	@$(PNPM) install

.PHONY: env
env: $(APP)/.env ## Create next-app/.env if it does not exist

.PHONY: install-hooks
install-hooks: ## Install the git pre-commit hook
	@./scripts/install-hooks.sh

##@ Local development

.PHONY: dev
dev: env ## Run the dev server locally
	@$(PNPM) dev

.PHONY: build
build: ## Build the app locally
	@$(PNPM) build

.PHONY: start
start: env build ## Build, then run the production server locally
	@$(PNPM) start

.PHONY: clean
clean: ## Remove local build output
	rm -rf $(APP)/.next

##@ Code quality

.PHONY: lint
lint: ## Run the linter
	@$(PNPM) lint

.PHONY: typecheck
typecheck: ## Run the type checker
	@$(PNPM) exec next typegen
	@$(PNPM) exec tsc --noEmit

.PHONY: test
test: ## Run the unit tests
	@$(PNPM) test

.PHONY: check
check: lint typecheck test ## Run all pre-commit checks

##@ Docker

.PHONY: docker-dev
docker-dev: env ## Run the dev container with hot reload
	@$(COMPOSE_DEV) up --build --renew-anon-volumes

.PHONY: docker-build
docker-build: ## Build the production image (no API URLs needed)
	@docker build -t next-env-example:latest $(APP)

.PHONY: docker-prod
docker-prod: docker-build ## Run the production container with this machine's environment
	@$(COMPOSE_PROD) up --no-build

.PHONY: docker-down
docker-down: ## Stop and remove dev and production containers
	@$(COMPOSE_DEV) down --volumes
	@$(COMPOSE_PROD) down

.PHONY: verify
verify: docker-build ## Test the production image against several API URLs
	@./scripts/verify.sh
