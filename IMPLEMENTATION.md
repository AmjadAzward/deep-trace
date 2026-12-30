# DeepTrace implementation status

The checklist in [info.md](info.md) defines the target. A verified file hash identifies the checkpoint bytes. It says nothing about clinical, scientific or legal validity.

- Foundation — Python 3.12 and Next.js dependency locks created on macOS arm64 with 8 GiB RAM.
- Detection — pinned ONNX registry implemented. CPU inference checks pending.
- Evidence, labs, reporting, research, deployment and end-to-end verification in progress.

## First integration pass

Seven pytest cases passed on macOS arm64 with all three pinned checkpoints. The run exercised real image inference and occlusion, video frame sampling, silence handling, metadata, unsigned C2PA inspection, all report formats and deletion. A warm forward pass on synthetic tensors took 82.94 ms (image), 83.50 ms (face) and 262.59 ms (speech) with CPUExecutionProvider. These single observations are software checks only. No labeled accuracy study has been performed.

## Browser and research integration

- Next.js production build and strict TypeScript check passed. The Chromium workflow uploaded the original sample, selected a computed noise overlay, generated a PDF, verified the download and removed the case.
- 34 Python tests passed with optional official C2PA fixtures and installed models. Two Node tests passed. All 15 listed extensions passed local ingestion checks.
- The SDK exercised the real face and speech paths and report download. The observed detector errors are recorded in [MODEL_CARD.md](MODEL_CARD.md).
- The research module supports owner-labeled evidence, held-out calibration, six benign image transforms and a small supervised classifier. No datasets or validated performance claims are bundled.
