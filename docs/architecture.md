# Execution and storage

```mermaid
flowchart LR
  Browser --> Next[Next.js]
  Next --> API[FastAPI]
  API --> SQL[(SQLite or PostgreSQL)]
  API --> Files[(Private files)]
  API --> Queue[Local executor or Redis]
  Queue --> Worker[Single worker]
  Worker --> Files
  Worker --> SQL
  Worker --> Vision[Image and frame analysis]
  Worker --> Audio[Speech and signals]
  Vision --> ONNX
  Audio --> ONNX
```

The API validates signatures and stream metadata, reads content credentials and stores the upload under an opaque ID. The original becomes read-only. New runs receive separate output directories. Worker updates are visible through server-sent events and job queries. Report generation and small research experiments execute in API threads.

The SQLAlchemy records table stores owner, kind, parent, timestamps and a typed-by-convention JSON payload. Investigations own evidence, logs and reports. Evidence owns jobs, which retain the configuration, derived filenames and digests. Deleting evidence invalidates all case report snapshots. Stopping a local service marks unfinished jobs interrupted on next startup. Use one API process and one worker. No distributed lock coordinates multiple API replicas.

Back up the database and files together with services stopped. Protect the backups to the same standard as the originals. Changing a key changes its owner namespace.
