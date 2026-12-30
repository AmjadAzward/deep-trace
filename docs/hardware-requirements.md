# Hardware

Development machine tested with Apple silicon, 8 GiB RAM, macOS arm64, Python 3.12 and ONNX CPU execution. Start with a 960-pixel working copy, a two-second sample interval and a single worker. For a slow system select one detector, lower resolution, disable occlusion and limit frame counts. Avoid running the full Compose stack alongside local inference on a memory-constrained system.

The Settings page and make verify-system report available memory, platform, decoder presence, ONNX execution providers and optional Torch backends. A missing Torch install produces an empty Torch device list. GPU availability here reflects runtime detection. This is not a hardware inventory.

Default limits are 80 MiB, 16 million pixels, five minutes and 24 sampled frames per run. MAX_MB and MAX_SECONDS can lower the first and third limits. MAX_PIXELS adjusts image and video validation. The UI permits at most 80 samples. See the [ONNX API reference](https://onnxruntime.ai/docs/api/python/api_summary.html) before selecting a provider. Intel macOS and NVIDIA execution remain unverified.
