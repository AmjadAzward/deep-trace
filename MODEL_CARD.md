# Detector cards

DeepTrace runs three third-party binary classifiers. The license labels below come from the linked ONNX repositories. No weights are distributed here. Review the original training data terms before a commercial or public deployment. The MIT license covers original DeepTrace code only.

| Task | Source and architecture | Size | License | Training data reported by publisher |
|---|---|---:|---|---|
| Synthetic image | [CapCheck ViT via ONNX Community](https://huggingface.co/onnx-community/ai-image-detection-ONNX) | 87,333,629 B | Apache-2.0 | CIFAKE |
| Face manipulation | [Deep Fake Detector v2 ViT via ONNX Community](https://huggingface.co/onnx-community/Deep-Fake-Detector-v2-Model-ONNX) | 87,333,629 B | Apache-2.0 | Curated face images. Exact composition unclear |
| Synthetic speech | [GPTTrace WavLM v3 by nakas](https://huggingface.co/nakas/gpttrace-wavlm-audio-v3) | 122,445,679 B | CC BY-SA 4.0 | ASVspoof 2019 LA, WaveFake, LJSpeech |

Each model uses the pinned quantized ONNX graph. [Registry](backend/app/registry.py) lists revisions, SHA-256 digests, input contracts, output labels and license details. The [speech reference implementation](https://github.com/andrewnakas/gpttrace/blob/main/js/engine/audio/classifier.worker.js) uses human then AI logits. We score each accepted window independently. Vision graphs both place the synthetic class second. The displayed score is the second component of softmax. The default 0.5 threshold is an operating convention. No deployment-specific calibration has been established.

## Observed failure cases

During local integration testing the image model exceeded its cutoff on the [scikit-image NASA astronaut photograph](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut). Both eligible windows from a local macOS speech synthesizer fell below the speech cutoff. The face pipeline found a frontal crop and completed inference. Neither example estimates population error rates. Do not infer authenticity, identity or wrongdoing from these outputs.

## Scope

Image training can reward dataset-specific textures. Frontal face detection can miss small, rotated and occluded faces. A frame-based score ignores intervening content. Speech activity detection can mistake music for speech and miss quiet voices. Quantization can change borderline scores. No generator attribution, identity recognition, liveness guarantee, audiovisual synchronization test or validated temporal classifier is provided.

The OpenCV cascade data ships via the dependency. Review its bundled notices, FFmpeg build configuration, C2PA SDK and other package licenses separately before redistribution. See the dependency locks and [research data policy](docs/research-datasets.md).
