import { useEffect, useRef, useState } from "react";
export type Prediction = {
  score: number;
  model: string;
  version: string;
  sha256: string;
  threshold: number;
  inferenceMs: number;
  input: string;
  runtime: string;
};
export default function Detector({
  source,
  result,
  complete,
}: {
  source: React.RefObject<HTMLImageElement | null>;
  result?: Prediction;
  complete: (p: Prediction) => void;
}) {
  const worker = useRef<Worker | null>(null);
  const [message, status] = useState(""),
    [running, set] = useState(false);
  useEffect(() => () => worker.current?.terminate(), []);
  function stop(text: string) {
    worker.current?.terminate();
    worker.current = null;
    set(false);
    status(text);
  }
  function start() {
    const image = source.current;
    if (!image?.naturalWidth) return;
    set(true);
    status("Starting worker…");
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 224;
      const g = c.getContext("2d")!;
      g.imageSmoothingQuality = "high";
      g.drawImage(image, 0, 0, 224, 224);
      const pixels = g.getImageData(0, 0, 224, 224).data;
      const w = new Worker("/detector.mjs", { type: "module" });
      worker.current = w;
      w.onerror = () =>
        stop(
          "Detector unavailable. Check browser support and available memory.",
        );
      w.onmessage = ({ data }) => {
        if (worker.current !== w) return;
        if (data.message) status(data.message);
        else if (data.error) stop("Unavailable · " + data.error);
        else {
          complete(data.result);
          stop("");
        }
      };
      w.postMessage(pixels, [pixels.buffer]);
    } catch {
      stop("Could not start the local detector.");
    }
  }
  return (
    <div className="card">
      <small>AI IMAGE DETECTION · ON DEVICE</small>
      <h3>CapCheck ViT</h3>
      <p>
        First run downloads an{" "}
        <a
          href="https://huggingface.co/onnx-community/ai-image-detection-ONNX"
          target="_blank"
          rel="noreferrer"
        >
          87.3 MB checkpoint
        </a>{" "}
        from Hugging Face and a 14 MB runtime. The browser may cache the
        verified model. Your image stays on this device.
      </p>
      <div className="row">
        <button
          className="primary"
          onClick={running ? () => stop("Cancelled") : start}
        >
          {running ? "Cancel inference" : "Run image detector"}
        </button>
        {typeof window !== "undefined" && "caches" in window && (
          <button
            disabled={running}
            onClick={async () => {
              try {
                await caches.delete("deeptrace-image-v1");
                status("Model cache cleared");
              } catch {
                status("Cache unavailable");
              }
            }}
          >
            Clear model cache
          </button>
        )}
        <span role="status">{message}</span>
      </div>
      {result && (
        <div className="score">
          <div className="spread">
            <b>Synthetic image score</b>
            <code>{result.score.toFixed(4)}</code>
          </div>
          <div className="meter">
            <div style={{ width: result.score * 100 + "%" }} />
            <i style={{ left: "50%" }} />
          </div>
          <p>
            {result.score >= result.threshold
              ? "Elevated score"
              : "Below threshold"}{" "}
            · {result.threshold} cutoff · {result.inferenceMs} ms · Uncalibrated
          </p>
        </div>
      )}
      <p>
        Trained on CIFAKE. Real photos can trigger high scores and generated
        images can score low. This model examines the source image, independent
        of the selected forensic layer.
      </p>
    </div>
  );
}
