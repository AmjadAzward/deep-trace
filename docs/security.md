# Operator controls

Store evidence on a private encrypted volume and restrict access to the service account. Local mode trusts all users who can reach the API. Never publish a keyless proxy. Hosted mode needs explicit keys, HTTPS, protected environment configuration and an operator-approved SITE_URL. Use a unique key per owner. Access controls apply to the record, original, artifact and report routes. Browser session cookies must be protected in transit.

The service uses generated storage IDs, input bounds, signature and decoder checks, subprocess argument arrays, timeouts, a bounded queue and authenticated artifact lookups. Treat decoder output, tags, report content and filenames as untrusted. FFmpeg invocation uses a protocol and format allowlist. See [FFmpeg protocol controls](https://ffmpeg.org/ffmpeg-protocols.html). No remote model code or pickle files are accepted.

These controls do not isolate all native decoders. For an exposed system, use separate unprivileged sandboxed processing, restricted outbound access, resource and storage quotas, external authentication and an independent security assessment. The in-process limiter is per owner per process. No tamper-resistant audit trail or encrypted database is built in.
