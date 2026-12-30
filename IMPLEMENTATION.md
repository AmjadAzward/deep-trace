# DeepTrace implementation status

The checklist in [info.md](info.md) defines the target. A verified file hash identifies the checkpoint bytes. It says nothing about clinical, scientific or legal validity.

- Foundation — Python 3.12 and Next.js dependency locks created on macOS arm64 with 8 GiB RAM.
- Detection — pinned ONNX registry implemented. CPU inference checks pending.
- Evidence, labs, reporting, research, deployment and end-to-end verification in progress.

## First integration pass

Seven pytest cases passed on macOS arm64 with all three pinned checkpoints. The run exercised real image inference and occlusion, video frame sampling, silence handling, metadata, unsigned C2PA inspection, all report formats and deletion. A warm forward pass on synthetic tensors took 82.94 ms (image), 83.50 ms (face) and 262.59 ms (speech) with CPUExecutionProvider. These single observations are software checks only. No labeled accuracy study has been performed.
