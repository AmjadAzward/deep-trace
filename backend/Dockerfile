FROM python:3.12-slim-bookworm AS runtime
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /usr/local/bin/uv
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libimage-exiftool-perl libgomp1 && rm -rf /var/lib/apt/lists/* && useradd -m -u 10001 trace
WORKDIR /work
COPY pyproject.toml uv.lock alembic.ini ./
COPY sdk/python sdk/python
RUN uv sync --locked --no-dev --extra full && mkdir /data && chown trace /data
COPY backend backend
COPY scripts scripts
ENV PATH="/work/.venv/bin:$PATH" DEEPTRACE_HOME=/data PYTHONDONTWRITEBYTECODE=1
USER trace
FROM runtime AS worker
CMD ["celery","-A","backend.app.jobs:celery","worker","--pool=solo","--concurrency=1","--loglevel=WARNING"]
FROM runtime AS api
EXPOSE 8000
CMD ["sh","-c","alembic upgrade head && exec uvicorn backend.app.main:app --host 0.0.0.0"]
