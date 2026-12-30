import { InferenceSession, Tensor, env } from "/ort/ort.wasm.min.mjs";
const version = "e3cfe99f2841930a040a6281682c10c989965603";
const sha256 =
  "11a8189f453b9bd7f3bbb6527f8aa5a116e6b6559ca933951ed434abf6ac8d95";
const url =
  "https://huggingface.co/onnx-community/ai-image-detection-ONNX/resolve/" +
  version +
  "/onnx/model_quantized.onnx";
env.wasm.numThreads = 1;
env.wasm.wasmPaths = new URL("/ort/", self.location.href).href;
const status = (message) => self.postMessage({ message });
async function model() {
  const cache = await caches.open("deeptrace-image-v1").catch(() => null);
  const stored = await cache?.match(url);
  status(stored ? "Checking cached model…" : "Downloading model · 87.3 MB…");
  const response =
    stored ||
    (await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer" }));
  if (!response.ok) throw Error("Model download failed");
  const data = await response.arrayBuffer();
  const actual = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  if (actual !== sha256) {
    await cache?.delete(url);
    throw Error("Model verification failed. Retry to download again.");
  }
  if (!stored) await cache?.put(url, new Response(data)).catch(() => {});
  return data;
}
self.onmessage = async ({ data }) => {
  try {
    const bytes = await model();
    status("Loading verified ViT model…");
    const session = await InferenceSession.create(bytes, {
      executionProviders: ["wasm"],
    });
    const input = new Float32Array(3 * 224 * 224);
    for (let i = 0; i < 224 * 224; i++)
      for (let c = 0; c < 3; c++)
        input[c * 224 * 224 + i] = data[4 * i + c] / 127.5 - 1;
    status("Scoring image on this device…");
    const start = performance.now();
    const outputs = await session.run({
      pixel_values: new Tensor("float32", input, [1, 3, 224, 224]),
    });
    const logits = outputs.logits.data;
    if (logits.length !== 2 || !logits.every(Number.isFinite))
      throw Error("Invalid detector output");
    const score = 1 / (1 + Math.exp(logits[0] - logits[1]));
    self.postMessage({
      result: {
        model: "CapCheck ViT",
        version,
        sha256,
        score,
        threshold: 0.5,
        inferenceMs: Math.round(performance.now() - start),
        runtime: "ONNX Runtime Web CPU",
        input: "Browser canvas RGB 224 × 224, normalized to [-1, 1]",
      },
    });
  } catch (e) {
    self.postMessage({ error: e.message || "Detector unavailable" });
  }
};
