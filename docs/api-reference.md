# REST interface

Start the API and open [interactive documentation](http://127.0.0.1:8000/api/docs) or [OpenAPI JSON](http://127.0.0.1:8000/api/openapi.json). The base is /api/v1. A configured server accepts X-API-Key. Browser clients can exchange that header at POST /session for a strict HTTP-only cookie. DELETE /session clears the cookie. Collection requests accept limit, offset and optional parent. The default page size is 100 and the maximum 500.

| Method | Relative path | Purpose |
|---|---|---|
| GET | /health, /system, /stats, /capabilities | Service, local runtime, activity and support |
| GET, POST | /investigations | List or create with a name |
| GET, PATCH, DELETE | /investigations/{id} | Read, update fields or remove a case |
| POST | /evidence/upload | Multipart file, investigation_id and optional sha512 |
| GET | /evidence/{id}/original, /evidence/{id}/metadata | Download or inspect |
| PATCH, DELETE | /evidence/{id} | Set bookmark query flag or delete file and dependent snapshots |
| POST | /evidence/{id}/verify-integrity | Recompute stored file hashes |
| POST | /analyze/{mode} | Supply evidence_id and options for image, video, audio, forensics, metadata or provenance |
| GET | /jobs/{id}/events | Subscribe to stage updates |
| POST | /jobs/{id}/cancel, /jobs/{id}/retry | Request cancellation or create a new run |
| GET | /analyses/{id}/frames, /segments or /explanations under the same ID | Inspect derived records |
| GET | /analyses/{id}/artifacts/{name} | Fetch an artifact by registered filename |
| GET | /models, /models/{id} | List manifests or inspect a model |
| POST | /models/{id}/{action} | Verify, install, disable, activate or remove |
| POST | /compare, /live | Compare left and right IDs or process local multipart camera JPEG |
| POST | /research/{mode} | Evaluate, robustness or train experiments with labeled samples |
| POST | /reports | Create with investigation_id and opt-in flags |
| GET | /reports/{id}/download?format=pdf | Download pdf, html, json or csv |
| DELETE | /reports/{id} | Remove one snapshot |
| GET, PATCH | /settings | Current owner's defaults |

The shared collection and detail routes cover investigations, evidence, activity, jobs, analyses and reports. Job lists omit results. Fetch a single job to inspect the configuration and result. Check status before accessing artifacts. Error details accompany 401, 403, 404, 409, 413, 415, 422 and 429 responses. Keep the X-Request-ID for troubleshooting. Use [FastAPI multipart uploads](https://fastapi.tiangolo.com/tutorial/request-files/) with a Content-Length.
