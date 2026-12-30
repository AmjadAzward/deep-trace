# Install detectors

```sh
make models-list
make models-install MODELS=image
# Optional, after reviewing licenses and storage
.venv/bin/python -m backend.app.registry face speech
```

The manual list command is .venv/bin/python -m backend.app.registry. With no MODELS override make models-install installs all three graphs, about 297 MB total. The two image graphs are 87.3 MB each and speech is 122.4 MB. Plan for temporary storage during replacement. The local Detectors screen lists sizes, license, input requirements, revision and status and offers install, verify, disable, enable and removal.

Hosted installations require operator installation using docker compose exec api python -m backend.app.registry image face speech. The API and worker share the model volume. Restart workers after changing provider configuration. [Review the model cards](../MODEL_CARD.md) before installing. For offline systems transfer the original quantized ONNX files as image.onnx, face.onnx and speech.onnx into MODEL_DIR and verify the status before use.
