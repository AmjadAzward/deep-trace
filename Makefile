.PHONY: setup dev test build verify-system models-list models-install seed docker-up docker-down clean e2e lint
MODELS ?= image face speech
setup:
	uv sync --locked
	npm --prefix frontend ci
	.venv/bin/alembic upgrade head
dev:
	.venv/bin/python -m scripts.dev
lint:
	.venv/bin/ruff check backend scripts sdk --select E4,E7,E9,F,I
	.venv/bin/ruff format --check backend scripts sdk
	npm --prefix frontend run check
test: lint
	.venv/bin/pytest -q -rs
	npm --prefix frontend test
build:
	.venv/bin/python -m compileall -q backend sdk/python/deeptrace
	npm --prefix frontend run build
verify-system:
	.venv/bin/python -m scripts.verify
models-list:
	.venv/bin/python -m backend.app.registry
models-install: models-list
	.venv/bin/python -m backend.app.registry $(MODELS)
seed:
	.venv/bin/python -m scripts.samples
e2e:
	cd frontend && node tests/workflow.mjs && node tests/media.mjs && node tests/browser-lab.mjs && node tests/history.mjs
docker-up:
	docker compose up -d --build
docker-down:
	docker compose down
clean:
	rm -rf frontend/.next .pytest_cache .ruff_cache
