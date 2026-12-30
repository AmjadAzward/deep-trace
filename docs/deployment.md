# Deployment

## Local

Use make dev for a single trusted user. Both listeners bind to loopback. Avoid publishing these ports. SQLite and local files are the default. See [installation](installation.md).

## Container deployment

Use the Docker Compose plugin. Create a new .env file with private permissions. If one exists, update it in place instead of replacing it. Set POSTGRES_PASSWORD and DEEPTRACE_KEYS to separate long random values, for example two independent outputs from openssl rand -hex 32. Each comma-separated API key defines one owner. Preserve those keys for access to existing records.

```sh
docker compose config --quiet
docker compose up --build -d
docker compose ps
docker compose exec api python -m backend.app.registry
# Optional model installation after reviewing sizes
docker compose exec api python -m backend.app.registry image
docker compose down
```

make docker-up and make docker-down wrap the start and stop commands. Use the web service at http://127.0.0.1:3000 and enter a key to sign in. PostgreSQL, Redis and FastAPI stay on the internal network. The web proxy is built with the API service address. API and Celery share the media volume. Compose uses [dependency health checks](https://docs.docker.com/compose/how-tos/startup-order/). Preserve the pg and media volumes together. Stopping containers preserves volumes.

## Private hosted access

Build Next.js for a persistent Node host with API_ORIGIN set to an internal FastAPI address and SITE_URL set to the browser origin. Use that same SITE_URL on the backend, set HOSTED=1, SECURE_COOKIES=1 and configure DEEPTRACE_KEYS. Terminate TLS at a trusted proxy. Restrict upstream access, preserve long-lived event streams and set request size and time limits. Use a private database, broker and volume. Authenticate every investigator individually. The API key mode lacks an identity provider, recovery and key rotation tooling.

For a hosted frontend such as Vercel, check the host's request-size and streaming constraints before selecting it. Keep workers, database, broker and evidence on persistent infrastructure. The [public Vercel deployment](https://deep-trace-mu.vercel.app/) builds from frontend on main with API_ORIGIN unset. In that mode the browser handles local media and there is no FastAPI proxy. Do not expose the current build to untrusted internet uploads without further isolation and review. DEMO=1 requires keys, limits file duration and size, shortens case retention and disables research. Do not distribute a shared key.

## Optional accelerators

The provided images use CPU inference. To experiment, install the appropriate vendor runtime and compatible ONNX Runtime build in an isolated environment. Confirm the desired provider appears in make verify-system before setting ONNX_PROVIDER. Check the reported provider and profile actual node placement. Some operators can fall back to CPU. Neither CUDA nor GPU training was verified.
