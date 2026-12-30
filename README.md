<div align="center">

<a href="https://deep-trace-mu.vercel.app/"><img src="docs/assets/banner.svg" alt="DeepTrace — Investigate the digital. Understand the authentic." width="100%" /></a>

[**Open live lab**](https://deep-trace-mu.vercel.app/browser) · [Explore a case](#explore-a-case) · [Workspace gallery](#workspace-gallery) · [**Quick start**](#start-locally) · [Model cards](MODEL_CARD.md) · [API reference](docs/api-reference.md) · [Docker](docs/deployment.md)

[![Next.js 16](https://img.shields.io/badge/Next.js-16_App_Router-101827?style=for-the-badge&logo=nextdotjs&logoColor=white)](frontend/app)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](frontend/components)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white)](frontend/package.json)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](pyproject.toml)

[![FastAPI](https://img.shields.io/badge/FastAPI-API-0F766E?style=for-the-badge&logo=fastapi&logoColor=white)](backend/app/main.py)
[![ONNX Runtime](https://img.shields.io/badge/ONNX_Runtime-CPU-5546B8?style=for-the-badge&logo=onnx&logoColor=white)](backend/app/registry.py)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-1D63ED?style=for-the-badge&logo=docker&logoColor=white)](docker-compose.yml)
[![MIT license](https://img.shields.io/badge/License-MIT-B45309?style=for-the-badge)](LICENSE)

</div>

---

# DeepTrace

A detector flagged a photograph. Which regions influenced the score? Did the file carry signed editing history? How much of the original recording did the model actually examine?

**DeepTrace** is a local-first media investigation workstation by **Amjad Azward**. Keep original files, forensic measurements, model outputs and review notes in one case. Inspect an image layer by layer, jump to individual video frames or listen to the exact speech window behind a score.

> [!IMPORTANT]
> Detector scores are uncalibrated. In local testing, the image classifier flagged a NASA photograph and the speech classifier missed synthesized speech. Review the [observed errors](MODEL_CARD.md) before interpreting a result.

## Try DeepTrace online

[Open the browser lab](https://deep-trace-mu.vercel.app/browser) and select **Try sample image**. Change JPEG quality, choose **Recalculate** and save the difference layer as a PNG. You can also open a local file up to 25 MiB to calculate SHA-256, inspect a waveform or capture a video frame. Files stay in the browser tab. Playback depends on browser codec support. For example, Chromium accepted our WebM fixture but could not decode an MPEG-4 Part 2 clip in an MP4 container.

Use **Analysis layer** to switch between edge strength, luminance, individual RGB channels and JPEG differences. Inspect working pixels and color histograms, or paste a reference hash under **Compare SHA-256**. For audio, click the waveform to seek, adjust playback speed and check peak amplitude and RMS. Audio and video notes capture the current playback time. Click a saved timestamp to return to it.

### Detect, save and export on your device

- **Run image detector** downloads the pinned [CapCheck ViT graph](MODEL_CARD.md) from Hugging Face on demand (87.3 MB) and loads the WebAssembly runtime (about 14 MB). The worker verifies the graph's SHA-256 before inference. The uncalibrated score can be wrong. Use **Clear model cache** to remove the locally cached graph.
- **Download PDF** or **Export JSON** captures the current findings, filename, digest and any completed image detector result. Image PDFs include the RGB histogram. Select **Include notes** to include your observations.
- **Save locally** creates a snapshot in this browser's IndexedDB, with the same note preference. Search **Local history** by filename, digest or note. Reopen an entry to export or delete it. No original media is stored. Save before changing files or closing the tab.

The [live Vercel edition](https://deep-trace-mu.vercel.app/) runs without a server-side analysis worker. For server-side cases, face and speech models, C2PA verification or full investigation reports, use the [self-hosted workspace](#start-locally) shown below.

## Explore a case

[![DeepTrace showing a noise residual over the original landscape illustration](frontend/public/preview.png)](frontend/public/preview.png)

Reproduce the view above after [local setup](#start-locally). The sample is a programmatically drawn landscape. You can explore the forensic layers without installing a detector.

1. Open **Investigations**, create a case and drop [range.png](frontend/public/range.png) into **Evidence**.
2. Expand **Integrity** and select **Verify hashes**. Run the analysis, choose **Noise** and lower the opacity to compare the residual with the illustration.
3. Look at the outline of the sun and the mountain ridges. Sharp edges produce a response even in a single drawing. Record that observation before interpreting the overlay.
4. Save your notes and generate a report. Include visuals only if the intended recipients may see the underlying media.

## Workspace gallery

Select any screenshot for a full-size view. These captures use generated test media from a local installation.

| [Investigation dashboard](docs/architecture.md) | [Video timeline](docs/video-forensics.md) |
| --- | --- |
| [![Dashboard with a sample investigation and completed job](docs/assets/dashboard.png)](docs/assets/dashboard.png) | [![Sampled video timeline, selected test frame and motion map](docs/assets/video.png)](docs/assets/video.png) |
| Follow a case from upload through the processing queue. | Jump to a timestamp and compare the sampled frame with its motion map. |
| **[Detector registry](docs/model-registry.md)** | **[Image laboratory](docs/image-forensics.md)** |
| [![Installed image, face and speech models with sizes and licenses](docs/assets/models.png)](docs/assets/models.png) | [![Image layers, pixel inspection and independent findings](frontend/public/preview.png)](frontend/public/preview.png) |
| Check the source, model size, license and verification state. | Inspect a residual, compare layers and review the RGB histogram. |

<details>
<summary><strong>Mobile preview</strong></summary>

<p align="center"><img src="docs/assets/mobile.png" width="320" alt="DeepTrace landing page on a narrow phone screen" /></p>

</details>

## Read the evidence

| Question | Where to look | Interpretation |
| --- | --- | --- |
| Which regions influenced the image score? | [Occlusion maps](docs/explainability.md) | The model runs again with each grid cell masked. A large change indicates sensitivity to that region. |
| Which frames deserve a closer look? | [Video review](docs/video-forensics.md) | Up to five sampled frames are ranked by image score. Skipped frames remain unknown. |
| How much speech contributed? | [Recording summary](docs/synthetic-speech.md) | Check the number and duration of eligible windows. Silence alone yields an inconclusive result. |
| Was a file signed? | [Content credentials](docs/content-provenance.md) | Inspect signature validity and signer trust separately. Missing credentials are common. |
| Can I reproduce the analysis? | [Run details](docs/report-generation.md) | Save the original digest, model revision, parameters and exported findings. |

<details>
<summary><strong>How DeepTrace summarizes speech windows</strong></summary>

For each eligible segment, let $d_i$ be its original duration and $z_i$ the synthetic speech logit minus the human speech logit. DeepTrace computes a duration-weighted mean and applies the sigmoid function.

$$
s = \sigma\left(\frac{\sum_i d_i z_i}{\sum_i d_i}\right)
$$

Excluded windows contribute no weight. When all windows are excluded, the summary has no score. Inspect individual intervals because a brief change can be easy to miss in the aggregate.

</details>

---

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

## Try the three media labs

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

### Repository layout

| Path | Contents |
| --- | --- |
| [frontend](frontend) | App Router pages, evidence viewers, model controls and browser tests |
| [backend/app](backend/app) | API, media processing, inference, research and reporting |
| [backend/tests](backend/tests) | Workflow, format, credential and research tests |
| [sdk/python](sdk/python) | Installable Python client and command-line tools |
| [scripts](scripts) | Local launcher, diagnostics and deterministic sample generation |
| [docs](docs) | Investigation guides, setup instructions and deployment notes |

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

### CPU measurements

The following timings come from individual ONNX Runtime calls on an 8 GiB Apple silicon Mac. They exclude startup, preprocessing and queue time.

| Model | Input | Forward time |
| --- | --- | ---: |
| CapCheck ViT | Synthetic 224-pixel test tensor | 82.94 ms |
| Deep Fake Detector v2 | Frontal face crop | 80.23 ms |
| GPTTrace WavLM v3 | Two eligible speech windows | 237.52 ms and 280.95 ms |

See [test conditions and remaining gaps](IMPLEMENTATION.md) and [GitHub Actions](https://github.com/AmjadAzward/deep-trace/actions/workflows/ci.yml). These measurements describe runtime on one machine. They do not estimate detection accuracy.

## Hosting and privacy

For self-hosting see [deployment instructions](docs/deployment.md). Create a private .env from .env.example, configure separate random database and owner secrets and run make docker-up. Use make docker-down to stop the stack. Keep workers and evidence on persistent infrastructure. A public internet deployment requires additional isolation and operational review.

Local mode trusts anyone who can access the loopback service. Use private storage and segregate keys across owners. Review the [privacy policy](docs/privacy.md), [operator controls](docs/security.md), [responsible use](docs/responsible-ai.md) and [security reporting](SECURITY.md). This software does not establish legal chain of custody.

## Documentation

[CLI commands](docs/cli.md) · [Python SDK](docs/python-sdk.md) · [Model installation](docs/model-installation.md) · [Hardware](docs/hardware-requirements.md) · [Troubleshooting](docs/troubleshooting.md) · [Change log](CHANGELOG.md)

## Contributing and roadmap

See [contributing](CONTRIBUTING.md) and the [change log](CHANGELOG.md). Priorities include independent detector evaluation, better codec previews, stronger decoder isolation, accessible mobile controls and validated accelerator profiles. [MIT](LICENSE) covers original code. Third-party packages, models and datasets retain separate terms.
