#!/bin/sh
set -eu
: "${DEEPTRACE_KEYS:?Private access key required}"
: "${SITE_URL:?Vercel production origin required}"
umask 077
install -d -m 700 -o trace -g trace /data
gosu trace alembic upgrade head
exec gosu trace uvicorn backend.app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --workers 1
