FROM python:3.12-slim-bookworm
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /usr/local/bin/uv
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libimage-exiftool-perl libgomp1 gosu ca-certificates && rm -rf /var/lib/apt/lists/* && useradd -m -u 10001 trace
WORKDIR /work
COPY pyproject.toml uv.lock alembic.ini ./
COPY sdk/python sdk/python
RUN uv sync --locked --no-dev
ENV PATH="/work/.venv/bin:$PATH" DEEPTRACE_HOME=/data MODEL_DIR=/opt/models PYTHONDONTWRITEBYTECODE=1
COPY backend/app/registry.py backend/app/registry.py
RUN python -m backend.app.registry image face speech && chmod -R a+rX /opt/models
COPY backend/app backend/app
COPY backend/migrations backend/migrations
COPY deployment/start-private.sh /work/
ENV HOSTED=1 SECURE_COOKIES=1 MAX_MB=25 MAX_SECONDS=120
EXPOSE 8000
CMD ["sh","/work/start-private.sh"]
