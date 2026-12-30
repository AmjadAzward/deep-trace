"use client";
import { useEffect, useRef, useState } from "react";
import { layers, pixels, signal, type Layer } from "../lib/measure";
import Detector, { type Prediction } from "./Detector";
import { Download, ShieldCheck } from "lucide-react";

type AudioInfo = ReturnType<typeof signal> & {
  duration: number;
  decodedRate: number;
  channels: number;
};
function Scope({
  url,
  player,
  measure,
}: {
  url: string;
  player: React.RefObject<HTMLAudioElement | null>;
  measure: (v: AudioInfo) => void;
}) {
  const [time, seek] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const ctx = new AudioContext();
    let active = true;
    fetch(url)
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        if (!active) return;
        const data = buffer.getChannelData(0),
          g = canvas.current!.getContext("2d")!;
        measure({
          ...signal(data),
          duration: buffer.duration,
          decodedRate: buffer.sampleRate,
          channels: buffer.numberOfChannels,
        });
        g.fillStyle = "#22d3ee";
        for (let i = 0; i < 1000; i++) {
          let amplitude = 0;
          for (
            let j = Math.floor((i * data.length) / 1000);
            j < ((i + 1) * data.length) / 1000;
            j++
          )
            amplitude = Math.max(amplitude, Math.abs(data[j]));
          g.fillRect(i, 90 - 89 * amplitude, 1, 1 + 178 * amplitude);
        }
      })
      .catch(() => {
        if (active) setError("Unable to decode this audio in your browser.");
      });
    return () => {
      active = false;
      void ctx.close();
    };
  }, [url, measure]);
  return (
    <>
      <audio
        src={url}
        ref={player}
        controls
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
      />
      <label>
        Playback speed
        <select
          defaultValue="1"
          onChange={(e) => {
            if (player.current) player.current.playbackRate = +e.target.value;
          }}
        >
          {[0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => (
            <option value={v} key={v}>
              {v}×
            </option>
          ))}
        </select>
      </label>
      <p>
        Peak amplitude · first channel · click to seek · {time.toFixed(2)} s
      </p>
      <canvas
        style={{ cursor: "crosshair" }}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect(),
            a = player.current;
          if (a && Number.isFinite(a.duration))
            a.currentTime = (a.duration * (e.clientX - box.left)) / box.width;
        }}
        className="wide"
        width="1000"
        height="180"
        ref={canvas}
      />
      {error}
    </>
  );
}
function Inspect({ file }: { file: File }) {
  const [url, set] = useState(""),
    [hash, digest] = useState(""),
    [detail, describe] = useState(""),
    [error, warn] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const [prediction, predict] = useState<Prediction>();
  const [stats, measure] = useState<AudioInfo>();
  const [notes, annotate] = useState<
    { seconds: number | null; text: string; view: string }[]
  >([]);
  const [expected, verify] = useState("");
  const [include, includeNotes] = useState(false);
  const [quality, q] = useState(85);
  const [mode, choose] = useState<Layer>(layers[0]);
  const [histogram, bins] = useState<number[][]>([]);
  const [sample, read] = useState(
    "Move over the image to inspect a working pixel",
  );
  const rgba = useRef<ImageData | null>(null);
  const generation = useRef(0);
  const [rendered, record] = useState("");
  const source = useRef<HTMLImageElement>(null),
    video = useRef<HTMLVideoElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const kind = file.type.split("/")[0];
  useEffect(() => {
    const u = URL.createObjectURL(file);
    set(u);
    file
      .arrayBuffer()
      .then((b) => crypto.subtle.digest("SHA-256", b))
      .then((b) =>
        digest(
          Array.from(new Uint8Array(b), (v) =>
            v.toString(16).padStart(2, "0"),
          ).join(""),
        ),
      )
      .catch(() => warn("Hash unavailable"));
    return () => URL.revokeObjectURL(u);
  }, [file]);
  function analyze(layer: Layer = mode) {
    const ticket = ++generation.current;
    const v = video.current,
      img = source.current,
      c = canvas.current!;
    if (!v && !img) return;
    const w = v?.videoWidth || img?.naturalWidth || 0,
      h = v?.videoHeight || img?.naturalHeight || 0;
    if (!w || !h) return;
    const scale = Math.min(1, 1200 / Math.max(w, h));
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    const g = c.getContext("2d")!;
    g.drawImage((v || img)!, 0, 0, c.width, c.height);
    describe(
      w +
        " × " +
        h +
        (v
          ? " · frame at " + v.currentTime.toFixed(3) + " s"
          : " · working copy " + c.width + " × " + c.height),
    );
    if (v) return;
    const original = g.getImageData(0, 0, c.width, c.height);
    rgba.current = original;
    const { output, histogram } = pixels(original.data, c.width, layer);
    bins(histogram);
    if (layer !== layers[0]) {
      const plane = g.createImageData(c.width, c.height);
      plane.data.set(output);
      g.putImageData(plane, 0, 0);
      record(layer);
      return;
    }
    record("");
    const jpeg = new Image();
    jpeg.onload = () => {
      if (ticket !== generation.current) return;
      record(layer + " · quality " + quality);
      g.drawImage(jpeg, 0, 0);
      const compressed = g.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < compressed.data.length; i++)
        compressed.data[i] =
          i % 4 === 3
            ? 255
            : 12 * Math.abs(original.data[i] - compressed.data[i]);
      g.putImageData(compressed, 0, 0);
    };
    jpeg.src = c.toDataURL("image/jpeg", quality / 100);
  }
  const fail = () =>
    warn("Unsupported codec or invalid media. Try another file.");
  function exportFindings() {
    const report = {
      created: new Date().toISOString(),
      name: file.name,
      bytes: file.size,
      type: file.type,
      sha256: hash,
      ...(kind === "image"
        ? {
            view: rendered,
            dimensions: detail,
            rgbHistogram: histogram,
            prediction,
          }
        : kind === "audio"
          ? { firstChannel: stats }
          : { capture: detail }),
      ...(include ? { notes } : {}),
      limitations:
        "Browser analysis. Any detector score is uncalibrated. No provenance verification. These results cannot establish authenticity.",
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
    );
    a.download = "deeptrace-" + hash.slice(0, 12) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  if (!url) return <p>Reading file…</p>;
  return (
    <>
      <div className="card">
        <h3>{file.name}</h3>
        <p>
          {file.size.toLocaleString()} bytes · {detail}
        </p>
        <code>SHA-256 · {hash || "Calculating…"}</code>
        {hash && (
          <details>
            <summary>Compare SHA-256</summary>
            <input
              aria-label="Expected SHA-256"
              className="wide"
              placeholder="Paste a known digest"
              value={expected}
              onChange={(e) => verify(e.target.value.trim().toLowerCase())}
            />
            <p role="status">
              {!expected
                ? ""
                : !/^[a-f0-9]{64}$/.test(expected)
                  ? "Enter 64 hexadecimal characters"
                  : hash === expected
                    ? "Digest matches"
                    : "Digest mismatch"}
            </p>
          </details>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
      {kind === "audio" ? (
        <div className="card">
          <Scope url={url} player={audio} measure={measure} />
          {stats && (
            <>
              <div className="grid3">
                {Object.entries({
                  Duration: stats.duration.toFixed(2) + " s",
                  "Decoded sample rate": stats.decodedRate + " Hz",
                  Channels: stats.channels,
                  "Peak amplitude": stats.peak.toFixed(5),
                  RMS: stats.rms.toFixed(5),
                  "Near full scale": stats.nearFullScale + " samples",
                  "Zero crossings": stats.crossings,
                }).map(([label, v]) => (
                  <div className="card" key={label}>
                    <small>{label}</small>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
              <p>
                Measurements use the first decoded channel. Samples at or above
                99.9% of full scale can occur without clipping.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid2">
          <div className="card">
            <small>ORIGINAL</small>
            {kind === "image" ? (
              <img
                src={url}
                alt="Source"
                onPointerMove={(ev) => {
                  const a = rgba.current;
                  if (!a) return;
                  const box = ev.currentTarget.getBoundingClientRect();
                  const x = Math.floor(
                      ((ev.clientX - box.left) * a.width) / box.width,
                    ),
                    y = Math.floor(
                      ((ev.clientY - box.top) * a.height) / box.height,
                    );
                  if (x < 0 || x >= a.width || y < 0 || y >= a.height) return;
                  const start = 4 * (x + y * a.width);
                  read(
                    "x " +
                      x +
                      " · y " +
                      y +
                      " · RGBA " +
                      a.data.slice(start, start + 4).join(" / "),
                  );
                }}
                onLoad={() => analyze()}
                onError={fail}
                ref={source}
              />
            ) : (
              <video
                src={url}
                controls
                ref={video}
                onLoadedData={() => analyze()}
                onSeeked={() => analyze()}
                onError={fail}
              />
            )}
            {kind === "image" && (
              <>
                <code>{sample}</code>
                <small>RGB HISTOGRAM · LOG SCALE</small>
                <svg
                  style={{ width: "100%", height: 100 }}
                  viewBox="0 0 256 80"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="RGB histogram"
                >
                  {histogram.map((row, i) => {
                    const max = Math.log1p(Math.max(1, ...histogram.flat()));
                    return (
                      <polyline
                        key={i}
                        points={row
                          .map(
                            (v, n) =>
                              n + "," + (79 - (77 * Math.log1p(v)) / max),
                          )
                          .join(" ")}
                        fill="none"
                        stroke={["#fb7185", "#34d399", "#60a5fa"][i]}
                      />
                    );
                  })}
                </svg>
              </>
            )}
          </div>
          <div className="card">
            {kind === "image" && (
              <label>
                Analysis layer
                <select
                  value={mode}
                  onChange={(e) => {
                    const value = e.target.value as Layer;
                    choose(value);
                    analyze(value);
                  }}
                >
                  {layers.map((layer) => (
                    <option key={layer}>{layer}</option>
                  ))}
                </select>
              </label>
            )}
            <small>
              {kind === "video"
                ? "FRAME CAPTURE"
                : rendered || "Preparing layer…"}
            </small>
            <canvas className="wide" ref={canvas} />
            {kind === "image" && mode === layers[0] && (
              <label>
                Quality {quality}
                <input
                  type="range"
                  min="30"
                  max="99"
                  value={quality}
                  onChange={(e) => q(+e.target.value)}
                />
              </label>
            )}
            <div className="row">
              <button onClick={() => analyze()}>
                {kind === "video" ? "Capture current frame" : "Recalculate"}
              </button>
              <button
                disabled={!detail || (kind === "image" && !rendered)}
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = canvas.current!.toDataURL();
                  a.download = "deeptrace-" + kind + ".png";
                  a.click();
                }}
              >
                <Download />
                Save PNG
              </button>
            </div>
          </div>
        </div>
      )}
      {kind === "image" && detail && (
        <Detector source={source} result={prediction} complete={predict} />
      )}
      <div className="card">
        <small>REVIEW NOTES</small>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const field = e.currentTarget.elements.namedItem(
              "observation",
            ) as HTMLInputElement;
            if (!field.value.trim()) return;
            annotate([
              ...notes,
              {
                seconds: (audio.current || video.current)?.currentTime ?? null,
                text: field.value.trim(),
                view: kind === "image" ? rendered : kind,
              },
            ]);
            field.value = "";
          }}
        >
          <input
            style={{ flex: 1 }}
            name="observation"
            aria-label="Observation"
            placeholder={
              kind === "image"
                ? "Describe this layer…"
                : "Mark the current playback time…"
            }
            maxLength={1000}
            required
          />
          <button>Add note</button>
        </form>
        {notes.map((n, i) => (
          <div key={i} className="entry">
            {n.seconds !== null ? (
              <button
                onClick={() => {
                  const el = audio.current || video.current;
                  if (el) {
                    el.pause();
                    el.currentTime = n.seconds!;
                  }
                }}
              >
                {n.seconds.toFixed(2)} s
              </button>
            ) : (
              <code>{n.view}</code>
            )}
            <p>{n.text}</p>
            <button
              onClick={() => annotate(notes.filter((_, index) => index !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <p>
          Switching files or closing this tab clears notes. The JSON export
          contains the filename, digest and current measurements.
        </p>
        <div className="row">
          <label>
            <input
              type="checkbox"
              checked={include}
              onChange={(e) => includeNotes(e.target.checked)}
            />
            Include notes
          </label>
          <button
            className="primary"
            disabled={
              !hash ||
              !!error ||
              !(kind === "image" ? rendered : kind === "audio" ? stats : detail)
            }
            onClick={exportFindings}
          >
            <Download />
            Export JSON
          </button>
        </div>
      </div>
    </>
  );
}

export default function BrowserLab({
  section,
  id,
}: {
  section: string;
  id?: string;
}) {
  const [file, set] = useState<File>(),
    [error, warn] = useState(""),
    [revision, bump] = useState(0);
  function open(f: File) {
    if (
      !/^(image\/(png|jpeg|webp|bmp)|audio\/.+|video\/.+)$/.test(f.type) ||
      f.size > 25 * 1024 ** 2
    ) {
      warn("Choose a supported media file up to 25 MiB.");
      return;
    }
    warn("");
    set(f);
    bump((n) => n + 1);
  }
  return (
    <div className="landing">
      <header>
        <a className="brand" href="/">
          <img src="/mark.svg" alt="" />
          DeepTrace
        </a>
        <a
          className="button"
          href={section === "docs" ? "/browser" : "/browser#guide"}
        >
          {section === "docs" ? "Open lab" : "Field guide"}
        </a>
      </header>
      <main>
        <div>
          <small>PUBLIC EDITION · BROWSER ONLY</small>
          <h1>{section === "docs" ? "Field guide" : "Inspect media"}</h1>
          <p>
            <ShieldCheck /> Analyze files on your device. Image detection is
            optional. Speech models and C2PA verification require the
            self-hosted application.
          </p>
        </div>
        {section !== "docs" && (
          <>
            <div className="card">
              <div className="row">
                <input
                  aria-label="Select media"
                  type="file"
                  accept={
                    id && ["audio", "video", "image"].includes(id)
                      ? id + "/*"
                      : "image/*,video/*,audio/*"
                  }
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) open(f);
                    e.target.value = "";
                  }}
                />
                <button
                  onClick={async () =>
                    open(
                      new File(
                        [await (await fetch("/range.png")).blob()],
                        "range.png",
                        { type: "image/png" },
                      ),
                    )
                  }
                >
                  Try sample image
                </button>
              </div>
              <p>
                PNG, JPEG, WebP, BMP or browser-compatible video and audio · 25
                MiB maximum
              </p>
              {error && <p role="alert">{error}</p>}
            </div>
            {file && <Inspect key={revision} file={file} />}
          </>
        )}
        <div className="card">
          <h3 id="guide">How to read the results</h3>
          <p>
            Compare SHA-256 with a known copy to check whether the bytes match.
            The digest cannot establish when or how the file was made.
          </p>
          <p>
            Image analysis shows the amplified difference after JPEG
            recompression. Edges and ordinary compression can produce bright
            regions. Change quality and recalculate to compare.
          </p>
          <p>
            Pause a video to capture a frame. The browser scales working copies
            to at most 1,200 pixels on the long side. For audio, the waveform
            shows peak amplitude across the first channel.
          </p>
          <p>
            These observations alone cannot establish whether media was
            manipulated.
          </p>
        </div>
      </main>
    </div>
  );
}
