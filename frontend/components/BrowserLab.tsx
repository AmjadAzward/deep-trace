"use client";
import { useEffect, useRef, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";

function Scope({ url }: { url: string }) {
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
  }, [url]);
  return (
    <>
      <audio src={url} controls />
      <p>Peak amplitude · first channel</p>
      <canvas className="wide" width="1000" height="180" ref={canvas} />
      {error}
    </>
  );
}
function Inspect({ file }: { file: File }) {
  const [url, set] = useState(""),
    [hash, digest] = useState(""),
    [detail, describe] = useState(""),
    [error, warn] = useState("");
  const [quality, q] = useState(85);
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
  function analyze() {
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
    const jpeg = new Image();
    jpeg.onload = () => {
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
  if (!url) return <p>Reading file…</p>;
  return (
    <>
      <div className="card">
        <h3>{file.name}</h3>
        <p>
          {file.size.toLocaleString()} bytes · {detail}
        </p>
        <code>SHA-256 · {hash || "Calculating…"}</code>
        {error && <p role="alert">{error}</p>}
      </div>
      {kind === "audio" ? (
        <div className="card">
          <Scope url={url} />
        </div>
      ) : (
        <div className="grid2">
          <div className="card">
            <small>ORIGINAL</small>
            {kind === "image" ? (
              <img
                src={url}
                alt="Source"
                onLoad={analyze}
                onError={fail}
                ref={source}
              />
            ) : (
              <video
                src={url}
                controls
                ref={video}
                onLoadedData={analyze}
                onSeeked={analyze}
                onError={fail}
              />
            )}
          </div>
          <div className="card">
            <small>
              {kind === "video" ? "FRAME CAPTURE" : "JPEG DIFFERENCE ×12"}
            </small>
            <canvas className="wide" ref={canvas} />
            {kind === "image" && (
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
              <button onClick={analyze}>
                {kind === "video" ? "Capture current frame" : "Recalculate"}
              </button>
              <button
                disabled={!detail}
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
            <ShieldCheck /> Files stay in this browser tab. AI detectors, case
            storage, C2PA and reports require the self-hosted application.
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
