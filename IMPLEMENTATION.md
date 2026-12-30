# DeepTrace delivery and verification

The original [project brief](info.md) remains intact. This is a working local implementation with real inference and known gaps. It has not undergone an independent scientific evaluation or a production security review.

## Repository map

| Path | Responsibility |
|---|---|
| frontend/app, frontend/components, frontend/lib | Next.js routes, views, controls, client state and API |
| backend/app/main.py, store.py, jobs.py | FastAPI, case ownership, persistence, local and Celery execution |
| backend/app/media.py, images.py, video.py, sound.py | Validation, metadata, provenance and forensic calculations |
| backend/app/registry.py, detection.py, research.py | Verified ONNX graph loading, attribution and experiments |
| backend/app/reports.py | PDF, HTML, JSON and CSV snapshots |
| backend/migrations, backend/tests, frontend/tests | Alembic, Pytest, Node and Chromium checks |
| sdk/python, scripts | Python SDK, CLI, development launcher, generated samples and diagnostics |
| docker-compose.yml, backend/Dockerfile, frontend/Dockerfile, .github/workflows | Service definitions, worker target and automated checks |
| docs, MODEL_CARD.md | Operating guides, model sources, licenses and caveats |

## Verified locally

- Apple silicon macOS, arm64, 8 GiB RAM, CPython 3.12.16 and Node 25.9.0. CPUExecutionProvider performed all detector tests. Next.js production build, Python compilation, strict TypeScript, Ruff checks and Alembic upgrade and schema comparison passed.
- 35 Python tests passed with three installed model files and four official external C2PA test fixtures. Two Node checks passed. The test client emits a deprecation warning about httpx. Missing optional assets cause explicit skips elsewhere.
- Browser checks exercised investigation creation, upload, analysis, layer controls, report generation, PDF download, audio and video timeline controls and deletion. Ten routes were inspected at 390 px viewport width. No physical mobile device was tested.
- The local suite accepted static JPEG, PNG, WebP, BMP, TIFF, MP4, MOV, AVI, MKV, WebM, WAV, MP3, FLAC, M4A and OGG fixtures. These are representative encodings only. Browser codec support varies.
- Pillow and FFprobe returned real dimensions, durations and stream fields. Image tests covered histograms, compression, frequency, noise and channels. Video checks covered timestamped sampling. Audio tests exercised silent input, waveform and spectral processing. The API generated and served all four report formats. The SDK also verified report download and cleanup.
- External [C2PA SDK fixtures](https://github.com/contentauth/c2pa-rs/tree/main/sdk/tests/fixtures) exercised valid signatures with untrusted signers, invalid signatures, an ingredient and missing credentials. This is local verification without an independently configured trust list.
- A synthetic six-item API exercise passed evaluation, held-out temperature fitting, JPEG robustness, opt-in classifier fitting and JSON export. Artificial labels tested code paths only. No accuracy result is claimed. A separate check confirmed cancellation and default exclusion of private notes.
- Test cases were deleted after local browser and SDK runs. The three optional graphs and generated fixtures remain local under the ignored artifacts directory.

## Recording and frame review

The audio summary weights same-model logits by the duration of eligible segments. Browser checks confirmed zero scored windows on silence. A separate local speech fixture produced three eligible windows out of four, and the JSON report retained the exact summary. A Chromium run selected each of the five highest-scoring samples in a test video and verified the displayed frame index against the timestamp and score in the API response. These exercises measure integration only.

## Detector checks

| Installed locally | Hash verification | Observed CPU forward time | Input |
|---|---|---:|---|
| CapCheck image ViT | Passed | 82.94 ms | Single synthetic 224-pixel tensor |
| Deep Fake Detector v2 | Passed | 80.23 ms | Frontal crop from the NASA astronaut fixture |
| GPTTrace WavLM v3 | Passed | 237.52 and 280.95 ms | Two eligible locally synthesized speech segments |

These are individual forward calls, excluding preprocessing, graph initialization and queues. Actual times vary. The image classifier crossed the threshold on a NASA photograph and the speech model missed both synthesized windows. Revisions, sources, dataset notes, licenses and interpretation are in [MODEL_CARD.md](MODEL_CARD.md). No representative labeled test set or calibrated production threshold is available.

## Remaining scope

- **Detection.** One model per task. No compatible same-task ensemble, generator attribution, out-of-distribution test, temporal neural model, lip-sync analysis, validated liveness or voice identification. Image and face explanations use score changes under occlusion. Grad-CAM, gradient integration and attention extraction are unavailable on the supplied adapters.
- **Research.** Small experiments use manually labeled evidence and export JSON. No restricted dataset imports, persistent run registry, training cancellation, automatic registration, GPU fine-tuning, large training jobs or video and audio robustness sweeps. Group selection depends on the investigator.
- **Workstation.** Comparison supports manually selected runs, joint playback start and image differencing. It does not register files or synchronize clocks continuously. Small screens use stacking and a navigation drawer. Some views expose detailed JSON. Metadata filtering omits precise GPS by default without a reveal option. No owner-to-owner sharing.
- **Infrastructure.** Local storage and SQL JSON records replace a separate table for each finding. Research and report requests use server threads. The supported topology uses one API process and one worker. There is no S3 backend, hardened native-decoder sandbox, identity provider, guaranteed secure erase or legally certified audit log.
- **Unverified.** Physical webcam capture, optional local ExifTool extraction, Intel Mac compatibility, GPU execution, high load and public hosting of the full backend. The [Vercel browser lab](https://deep-trace-mu.vercel.app/) was tested independently with image, WAV and WebM inputs.

## Reproduction

Use [installation](docs/installation.md), [model setup](docs/model-installation.md) and [deployment](docs/deployment.md). Run make test with C2PA_FIXTURES set to the official local test directory, then make build. With a running server, generated samples and Playwright Chromium installed, run make e2e. Never use case evidence for training without separate authorization.

## Linux CI

[GitHub Actions run 52672350975](https://github.com/AmjadAzward/deep-trace/actions/runs/52672350975) passed both jobs. The CPU job built the app and ran tests and Chromium workflows without optional models. The Compose job built and started Next.js, FastAPI, PostgreSQL, Redis and Celery, waited for the web proxy to reach the API, used a temporary key to create a case and upload a generated illustration, waited for worker completion and deleted the case. Docker was unavailable locally. The Linux runner supplied the deployment verification.
