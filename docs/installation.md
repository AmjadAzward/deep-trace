# Local setup

From the repository root on macOS or Linux, install [uv](https://docs.astral.sh/uv/), Node 24 with npm and Make. The locked workspace selects CPython 3.12. Install FFmpeg and FFprobe on Linux. macOS uses the locked ffmpeg-binaries package. Add ExifTool to PATH for optional IPTC and XMP extraction.

```sh
make setup
make verify-system
make seed
make dev
```

Open http://127.0.0.1:3000. Pick an illustration or test pattern from artifacts/samples. Seed writes only the three named generated samples. Stop the development processes with Ctrl+C. Detector installation is a separate step.

## Manual equivalents

```sh
uv sync --locked
npm --prefix frontend ci
.venv/bin/alembic upgrade head
.venv/bin/python -m scripts.verify
.venv/bin/python -m scripts.samples
.venv/bin/python -m scripts.dev
# Or run the two processes in separate terminals
.venv/bin/uvicorn backend.app.main:app --host 127.0.0.1
npm --prefix frontend run dev -- --hostname 127.0.0.1
```

Run tests with .venv/bin/pytest -q -rs, npm --prefix frontend test and npm --prefix frontend run check. For production assets run npm --prefix frontend run build then npm --prefix frontend run start -- --hostname 127.0.0.1. Stop Next development mode before building. Set API_ORIGIN before building if FastAPI uses another host. Follow the [Next installation reference](https://nextjs.org/docs/app/getting-started/installation).

The default install includes the SDK. The full worker environment uses uv sync --locked --extra full. The optional research environment uses uv sync --locked --extra training and may download large packages. Neither activates GPU execution automatically.
