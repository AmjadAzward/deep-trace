# Occlusion sensitivity

Enable Occlusion maps for images before starting. DeepTrace measures the original synthetic score and repeats inference with each cell of a 4×4 grid set to the normalized mean. The JSON stores the original score minus each occluded score. A magenta cell means removing that region lowered the score. Cyan indicates the reverse. Check the numerical changes because colors scale to the largest absolute change in a single map.

Use the layer selector and opacity to compare the resized grid with the working image. Face maps refer only to their respective crops. Occlusion can introduce artifacts itself and does not identify edited pixels. The quantized ONNX adapters do not expose gradients or attention. See [Zeiler and Fergus, Visualizing and Understanding Convolutional Networks](https://arxiv.org/abs/1311.2901).
