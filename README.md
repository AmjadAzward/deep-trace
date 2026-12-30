<p align="center"><img src="frontend/public/mark.svg" width="68" alt="DeepTrace fingerprint and waveform"></p>

# DeepTrace

**Investigate the digital. Understand the authentic.**

DeepTrace is a local-first media investigation workstation by Amjad Azward. A synthetic image, a face edit and an ordinary recompression can leave different traces. DeepTrace keeps the original file, measured signals, detector outputs and recorded provenance together so an investigator can examine each finding independently.

[Installation](docs/installation.md) · [Implementation status](IMPLEMENTATION.md) · [Model cards](MODEL_CARD.md) · [API](docs/api-reference.md) · [Privacy](docs/privacy.md)

![Actual DeepTrace case showing a computed noise residual over an original programmatic illustration](frontend/public/preview.png)

The screenshot shows a real run on the generated landscape fixture. Its score is uncalibrated. Neither detector scores nor content credentials prove authenticity. During local integration testing the image classifier flagged a NASA photograph and the speech classifier missed synthesized speech. Review [known limitations](MODEL_CARD.md) before using results.

## Start locally

Use macOS or Linux with uv, Node.js 24, npm and Make. Install FFmpeg and FFprobe on Linux. The development environment selects Python 3.12. The default profile needs no GPU, Redis, database server or downloaded detector. Local CPU operation was tested on an 8 GiB Apple silicon Mac.

```sh
git clone https://github.com/AmjadAzward/deep-trace.git
cd deep-trace
make setup
make verify-system
make seed
make dev
```

Open [DeepTrace](http://127.0.0.1:3000) and choose **Start an investigation**. [Interactive API docs](http://127.0.0.1:8000/api/docs) run alongside it. Stop both with Ctrl+C. See [manual installation](docs/installation.md), [hardware limits](docs/hardware-requirements.md) and [troubleshooting](docs/troubleshooting.md).

### Optional model installation

```sh
make models-list
make models-install MODELS=image
# Install both other models if their terms and requirements are suitable
make models-install MODELS="face speech"
```

| Target | Architecture | Download | Model license |
|---|---|---:|---|
| Synthetic imagery | CapCheck ViT | 87.3 MB | Apache-2.0 |
| Face manipulation | Deep Fake Detector v2 ViT | 87.3 MB | Apache-2.0 |
| Synthetic speech | GPTTrace WavLM v3 | 122.4 MB | CC BY-SA 4.0 |

The [registry](docs/model-registry.md) verifies SHA-256 against pinned graph revisions. The [installation guide](docs/model-installation.md) describes local and offline operation. See the [publisher links and task limitations](MODEL_CARD.md). Weights stay outside Git. The default inference provider is CPU.

## First investigation

1. **Create a case.** Give it a name, add a description and select one-hour retention if appropriate. Drop an authorized file or one of the generated examples from artifacts/samples into Evidence. Check Integrity to verify the original.
2. **Inspect an image.** Try range.png. Select available modules, enable occlusion for model explanations and run analysis. Toggle ELA, noise variance, FFT, DCT, RGB and match layers. Adjust opacity or compare side by side. Hover to sample a pixel.
3. **Review video.** Add pattern.mp4. Choose interval and frame cap. Open the timeline, jump to a sample, inspect motion and export frames. Unexamined frames remain unknown. No temporal deepfake model is used.
4. **Review audio.** Add silence.wav to verify an inconclusive speech result. Use an authorized voice recording for speech analysis. Select waveform segments and compare the spectrogram, Mel, MFCC and statistics views.
5. **Check provenance.** Expand Metadata and Content credentials. Review C2PA state, signature, signer trust and available actions separately. Missing tags and missing credentials are inconclusive.
6. **Export.** Record notes and select the information to include. Generate a case report and download PDF, HTML, JSON or CSV. Review sensitive fields before sharing. Removing an item also removes the case's stored report snapshots.

| Laboratory | Accepted uploads | Guides |
|---|---|---|
| Images | Static JPEG, PNG, WebP, BMP, TIFF | [Forensics](docs/image-forensics.md), [image inference](docs/image-detection.md), [face regions](docs/facial-deepfakes.md) |
| Video | MP4, MOV, AVI, MKV, WebM | [Sampling and motion](docs/video-forensics.md) |
| Audio | WAV, MP3, FLAC, M4A, OGG | [Signal analysis](docs/audio-forensics.md), [speech](docs/synthetic-speech.md) |

Container acceptance depends on the installed codecs. Browser playback support varies. Read about [metadata](docs/metadata-analysis.md), [content credentials](docs/content-provenance.md), [occlusion](docs/explainability.md), [interpreting evidence](docs/evidence-fusion.md) and [report generation](docs/report-generation.md).

## System design

```mermaid
flowchart LR
  Web[Next.js workstation] --> API[FastAPI]
  SDK[Python client and CLI] --> API
  API --> DB[(SQLite or PostgreSQL)]
  API --> Store[(Originals and artifacts)]
  API --> Queue[Local queue or Redis and Celery]
  Queue --> Engine[OpenCV, SciPy, FFmpeg and ONNX]
  Engine --> Store
  Engine --> DB
  DB --> Reports[Case reports]
```

The [architecture guide](docs/architecture.md) describes the ownership model and job lifecycle. The frontend uses React, strict TypeScript, Tailwind CSS, Lucide, Recharts, WaveSurfer, TanStack Query and Zustand. The Python backend uses FastAPI, SQLAlchemy, Alembic, Pillow, C2PA, ONNX Runtime and ReportLab. The forensic and inference modules live in backend/app to share the same validation and storage contracts.

## API and automation

```sh
curl -fsS http://127.0.0.1:8000/api/v1/health
curl -fsS http://127.0.0.1:8000/api/v1/investigations \
  -H 'Content-Type: application/json' -d '{"name":"Review"}'
.venv/bin/deeptrace analyze image frontend/public/range.png
```

```python
from deeptrace import DeepTraceClient

with DeepTraceClient() as client:
    case = client.investigations.create(name="Image review")
    item = client.evidence.upload(case.id, "frontend/public/range.png")
    job = client.analyze.image(evidence_id=item.id)
    print(client.jobs.wait(job.id).status)
```

See [REST endpoints](docs/api-reference.md), [SDK](docs/python-sdk.md) and [CLI](docs/cli.md). These examples create real records.

## Research and verification

Assign authorized [labeled samples](docs/research-datasets.md) to source-separated splits. Use [evaluation](docs/evaluation-methodology.md) to review errors, class rates, ROC and precision-recall curves. Keep [calibration](docs/calibration.md) separate from the test set. Compare [benign transformations](docs/robustness-testing.md) or [train a small classifier](docs/model-training.md) with explicit consent. No benchmark data or measured population accuracy ships with this project.

```sh
make test
make build
# With the app running and sample files generated
(cd frontend && npx playwright install chromium --only-shell)
make e2e
```

CI runs on Linux without large checkpoint downloads. Optional tests skip when external files are absent. See [verification results and outstanding work](IMPLEMENTATION.md).

## Hosting and privacy

For self-hosting see [deployment instructions](docs/deployment.md). Create a private .env from .env.example, configure separate random database and owner secrets and run make docker-up. Use make docker-down to stop the stack. Keep workers and evidence on persistent infrastructure. A public internet deployment requires additional isolation and operational review.

Local mode trusts anyone who can access the loopback service. Use private storage and segregate keys across owners. Review the [privacy policy](docs/privacy.md), [operator controls](docs/security.md), [responsible use](docs/responsible-ai.md) and [security reporting](SECURITY.md). This software does not establish legal chain of custody.

## Contributing and roadmap

See [contributing](CONTRIBUTING.md) and the [change log](CHANGELOG.md). Priorities include independent detector evaluation, better codec previews, stronger decoder isolation, accessible mobile controls and validated accelerator profiles. [MIT](LICENSE) covers original code. Third-party packages, models and datasets retain separate terms.
