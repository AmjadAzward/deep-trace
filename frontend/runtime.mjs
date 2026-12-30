import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/ort", { recursive: true });
for (const name of [
  "ort.wasm.min.mjs",
  "ort-wasm-simd-threaded.mjs",
  "ort-wasm-simd-threaded.wasm",
]) {
  copyFileSync(
    "node_modules/onnxruntime-web/dist/" + name,
    "public/ort/" + name,
  );
}
