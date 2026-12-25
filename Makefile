# Everforest Resources - shortcuts for the npm scripts in package.json

.PHONY: all generate validate lint lint-fix format test verify ci build
.PHONY: install install-dry install-backup demo dev release help

all: build

generate validate lint format test verify ci build demo dev release:
	npm run $@

lint-fix:
	npm run lint:fix

install:
	./install.sh

install-dry:
	./install.sh --dry-run

install-backup:
	./install.sh --backup

help:
	@echo "Development:"
	@echo "  make generate        Write all theme files from the templates"
	@echo "  make validate        Check the palette, templates and theme files"
	@echo "  make build           Run generate and validate"
	@echo "  make lint            Run Biome and the EditorConfig check"
	@echo "  make lint-fix        Fix what Biome can fix"
	@echo "  make format          Format the code with Biome"
	@echo "  make demo            Serve the web demo on 127.0.0.1:3000"
	@echo "  make dev             Run generate and demo"
	@echo ""
	@echo "Checks:"
	@echo "  make test            Run the unit and browser tests"
	@echo "  make verify          Load the themes in their tools, in a container"
	@echo "  make ci              Run lint, validate and test"
	@echo "  make release         Run ci and tag the version of package.json"
	@echo ""
	@echo "Installation:"
	@echo "  make install         Install the themes"
	@echo "  make install-dry     Show what would be installed"
	@echo "  make install-backup  Install, and keep a copy of replaced files"
