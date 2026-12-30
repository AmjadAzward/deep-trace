import { useState, useRef, useEffect } from "react";
import {
  ZoomIn,
  ZoomOut,
  Download,
  Maximize,
  SkipBack,
  SkipForward,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Row, artifacts, fileURL, save } from "../lib/api";

export function Score({ p }: { p?: Row }) {
  if (!p) return null;
  return (
    <div className="score">
      <div className="spread">
        <b>{p.model} detector</b>
        <code>{p.score.toFixed(4)}</code>
      </div>
      <div className="meter">
        <div style={{ width: p.score * 100 + "%" }} />
        <i style={{ left: p.threshold * 100 + "%" }} />
      </div>
      <p>
        {p.elevated ? "Elevated score" : "Below threshold"} · {p.threshold}{" "}
        cutoff · {p.inference_ms} ms
      </p>
    </div>
  );
}
export function Histogram({ bins }: { bins?: number[][] }) {
  if (!bins) return null;
  const series = bins[0].map((_, i) => ({
    R: bins[0][i],
    G: bins[1][i],
    B: bins[2][i],
  }));
  return (
    <div className="chart">
      <small>RGB HISTOGRAM</small>
      <ResponsiveContainer width="100%" height={105}>
        <AreaChart data={series}>
          <Tooltip contentStyle={{ background: "#131a26" }} />
          {["R", "G", "B"].map((k, i) => (
            <Area
              isAnimationActive={false}
              key={k}
              dataKey={k}
              stroke={["#fb7185", "#34d399", "#60a5fa"][i]}
              fill={["#fb7185", "#34d399", "#60a5fa"][i]}
              fillOpacity={0.17}
              dot={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
function Picture({ src, r, root }: { src: string; r: Row; root: string }) {
  const [view, set] = useState("preview"),
    [zoom, z] = useState(1),
    [opacity, o] = useState(1),
    [pixel, p] = useState(""),
    [side, s] = useState(false),
    [hue, h] = useState(0);
  const drag = useRef<number[]>([]);
  const original = r.views ? root + "preview.png" : src;
  const overlay =
    view === "occlusion" ? root + r.explanation.file : root + view + ".png";
  const active = view === "preview" ? original : overlay;
  return (
    <>
      <div className="row controls">
        {r.views && (
          <select
            aria-label="Analysis layer"
            value={view}
            onChange={(e) => set(e.target.value)}
          >
            {[...r.views, ...(r.explanation ? ["occlusion"] : [])].map((v) => (
              <option key={v} value={v}>
                {v === "preview" ? "Working image" : v.toUpperCase()}
              </option>
            ))}
          </select>
        )}
        <button title="Zoom out" onClick={() => z(Math.max(0.5, zoom - 0.25))}>
          <ZoomOut />
        </button>
        <code>{zoom * 100}%</code>
        <button title="Zoom in" onClick={() => z(Math.min(5, zoom + 0.25))}>
          <ZoomIn />
        </button>
        <a download href={active} title="Download selected layer">
          <Download />
        </a>
        {view !== "preview" && (
          <>
            <label>
              Opacity
              <input
                type="range"
                min="0"
                max="1"
                step=".05"
                value={opacity}
                onChange={(e) => o(+e.target.value)}
              />
            </label>
            <select
              aria-label="Palette"
              value={hue}
              onChange={(e) => h(+e.target.value)}
            >
              <option value={0}>Native</option>
              <option value={130}>Cool shift</option>
              <option value={240}>Warm shift</option>
            </select>
            <label>
              <input type="checkbox" checked={side} onChange={() => s(!side)} />
              Side by side
            </label>
          </>
        )}
      </div>
      <div
        className="stage"
        onPointerDown={(e) => {
          drag.current = [
            e.clientX,
            e.clientY,
            e.currentTarget.scrollLeft,
            e.currentTarget.scrollTop,
          ];
        }}
        onPointerMove={(e) => {
          if (e.buttons && drag.current.length) {
            const [x, y, l, t] = drag.current;
            e.currentTarget.scrollTo(l + x - e.clientX, t + y - e.clientY);
          }
        }}
      >
        <div
          style={{
            width: zoom * 100 + "%",
            minWidth: zoom * 100 + "%",
            display: "flex",
            margin: "auto",
          }}
        >
          {side && view !== "preview" && (
            <img
              src={original}
              alt="Working original"
              style={{ width: "50%" }}
            />
          )}
          <div style={{ position: "relative", flex: 1 }}>
            <img
              src={original}
              alt="Evidence"
              draggable={false}
              onMouseMove={(e) => {
                const img = e.currentTarget,
                  b = img.getBoundingClientRect(),
                  x = Math.floor(
                    ((e.clientX - b.x) * img.naturalWidth) / b.width,
                  ),
                  y = Math.floor(
                    ((e.clientY - b.y) * img.naturalHeight) / b.height,
                  );
                const c = document.createElement("canvas").getContext("2d")!;
                c.drawImage(img, x, y, 1, 1, 0, 0, 1, 1);
                p(
                  "x " +
                    x +
                    "   y " +
                    y +
                    "   RGB " +
                    [...c.getImageData(0, 0, 1, 1).data]
                      .slice(0, 3)
                      .join(" / "),
                );
              }}
            />
            {view !== "preview" && (
              <img
                className="layer"
                src={overlay}
                alt={view}
                style={{ opacity, filter: "hue-rotate(" + hue + "deg)" }}
              />
            )}
            {view === "preview" &&
              r.faces?.map((f: Row, i: number) => (
                <i
                  className="box"
                  key={i}
                  style={{
                    left: (f.box[0] * 100) / r.width + "%",
                    top: (f.box[1] * 100) / r.height + "%",
                    width: (f.box[2] * 100) / r.width + "%",
                    height: (f.box[3] * 100) / r.height + "%",
                  }}
                />
              ))}
          </div>
        </div>
      </div>
      <code>{pixel || "Hover to sample RGB · Drag to pan"}</code>
      {view === "occlusion" && <p>{r.explanation.method}</p>}
      {view === "ela" && (
        <p>
          JPEG difference ×12. Compression differences alone cannot establish
          manipulation.
        </p>
      )}
      {view === "matches" && (
        <p>
          {r.candidate_pairs.length} candidate matches. Repeated textures cause
          false positives.
        </p>
      )}
      <Histogram bins={r.histogram} />
    </>
  );
}
function Timeline({ rows, seek }: { rows: Row[]; seek: (n: number) => void }) {
  const [min, set] = useState(0);
  return (
    <>
      <div className="spread">
        <label>
          Min. score
          <input
            type="range"
            min="0"
            step=".05"
            max="1"
            value={min}
            onChange={(e) => set(+e.target.value)}
          />
          {min}
        </label>
        <button onClick={() => save(rows, "timeline")}>
          <Download /> JSON
        </button>
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <AreaChart
          data={rows.map((r) => ({
            time: r.time ?? r.start,
            score: r.prediction?.score,
            rms: r.rms,
            difference: r.difference,
          }))}
        >
          <XAxis dataKey="time" />
          <YAxis width={36} domain={[0, 1]} />
          <Tooltip contentStyle={{ background: "#131a26" }} />
          {["score", "rms", "difference"].map((v, i) => (
            <Area
              key={v}
              dataKey={v}
              stroke={["#22d3ee", "#818cf8", "#94a3b8"][i]}
              fill="none"
              dot
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
      <div className="scroll">
        {rows.map(
          (x, i) =>
            (x.prediction?.score ?? 0) >= min && (
              <button key={i} onClick={() => seek(i)}>
                {(x.time ?? x.start).toFixed(2)}s ·{" "}
                {x.prediction?.score.toFixed(3) ?? "—"}
              </button>
            ),
        )}
      </div>
    </>
  );
}
function Movie({ src, r, root }: { src: string; r: Row; root: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [index, set] = useState(0);
  const f = r.frames?.[index];
  function seek(i: number) {
    set(i);
    ref.current!.pause();
    ref.current!.currentTime = r.frames[i].time;
  }
  function step(n: number) {
    const el = ref.current!;
    el.pause();
    el.currentTime += n / (r.fps || 30);
  }
  return (
    <>
      <video ref={ref} src={src} controls />
      {f && (
        <>
          <div className="row">
            <button title="Previous frame" onClick={() => step(-1)}>
              <SkipBack />
            </button>
            <button title="Next frame" onClick={() => step(1)}>
              <SkipForward />
            </button>
            <code>
              {r.sampled} samples · {r.fps.toFixed(2)} fps
            </code>
          </div>
          <p>
            {r.coverage} Gray indicates visual change, cyan shows image scores.
          </p>
          <Timeline rows={r.frames} seek={seek} />
          {r.review_frames?.length > 0 && (
            <details>
              <summary>Highest image scores · sampled frames</summary>
              <p>
                Review each sample in context. Ranking does not establish
                manipulation.
              </p>
              <div className="scroll">
                {r.review_frames.map((v: Row) => (
                  <button key={v.position} onClick={() => seek(v.position)}>
                    {v.time.toFixed(2)}s · {v.score.toFixed(3)}
                  </button>
                ))}
              </div>
            </details>
          )}
          <div className="grid2">
            <a href={root + f.file} download>
              <img src={root + f.file} alt="Selected frame" />
              Frame {f.index} · scene {f.scene + 1} <Download />
            </a>
            {f.flow && (
              <a href={root + f.flow}>
                <img src={root + f.flow} alt="Motion magnitude" />
                Motion magnitude
              </a>
            )}
          </div>
          <Score p={f.prediction} />
          <Faces rows={f.faces} root={root} />
          <details>
            <summary>Sample data</summary>
            <pre>{JSON.stringify(f, null, 2)}</pre>
          </details>
        </>
      )}
    </>
  );
}
function Sound({ src, r, root }: { src: string; r: Row; root: string }) {
  const wave = useRef<HTMLDivElement>(null);
  const api = useRef<any>(null);
  const [index, set] = useState(0),
    [map, select] = useState("spectrogram");
  const seg = r.segments?.[index];
  useEffect(() => {
    let alive = true;
    import("wavesurfer.js").then(({ default: Wave }) => {
      if (alive)
        api.current = Wave.create({
          container: wave.current!,
          url: src,
          waveColor: "#06b6d4",
          progressColor: "#818cf8",
          height: 110,
          mediaControls: true,
        });
    });
    return () => {
      alive = false;
      api.current?.destroy();
    };
  }, [src]);
  return (
    <>
      <div ref={wave} />
      <div className="row">
        <label>
          Zoom
          <input
            type="range"
            min="1"
            max="200"
            defaultValue="1"
            onChange={(e) => api.current?.zoom(+e.target.value)}
          />
        </label>
        <select
          aria-label="Playback speed"
          defaultValue="1"
          onChange={(e) => api.current?.setPlaybackRate(+e.target.value)}
        >
          {[0.5, 1, 1.5, 2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </div>
      {seg && (
        <>
          <select
            aria-label="Spectrum view"
            value={map}
            onChange={(e) => select(e.target.value)}
          >
            {["spectrogram", "mel", "mfcc", "spectrum"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <img src={root + map + ".png"} alt={map} />
          <p>
            Time → · Low frequencies at bottom for spectral views · Violet RMS ·
            Cyan speech detector score
          </p>
          <Timeline
            rows={r.segments}
            seek={(i) => {
              set(i);
              const s = r.segments[i];
              api.current?.play(s.start, s.end);
            }}
          />
          {r.speech_summary && (
            <div className="card">
              <small>RECORDING · SPEECH</small>
              <b>{r.speech_summary.score?.toFixed(4) ?? "Inconclusive"}</b>
              <p>
                {r.speech_summary.scored} of {r.speech_summary.total} windows
                scored · {r.speech_summary.scored_seconds.toFixed(2)} s
              </p>
              <p>{r.speech_summary.method}</p>
            </div>
          )}
          <small>SELECTED SEGMENT</small>
          <Score p={seg.prediction} />
          <p>{seg.status}</p>
          <details>
            <summary>Segment {index + 1} measurements</summary>
            <pre>{JSON.stringify(seg, null, 2)}</pre>
          </details>
        </>
      )}
    </>
  );
}
export function Faces({ rows, root }: { rows?: Row[]; root: string }) {
  return rows?.map((f, i) => (
    <div key={i}>
      <a href={root + f.file}>
        <img className="face" alt="Face region" src={root + f.file} />
      </a>
      {f.explanation && <a href={root + f.explanation.file}>Occlusion map</a>}
      <Score p={f.prediction} />
      <p>{f.status}</p>
    </div>
  ));
}
export default function Viewer({ e, job }: { e: Row; job?: Row }) {
  const root = artifacts(job?.id),
    src = fileURL(e.id),
    r = job?.result || {};
  const wrap = useRef<HTMLDivElement>(null);
  return (
    <div ref={wrap} className="card viewer">
      <div className="spread">
        <h3>{e.filename}</h3>
        <button
          title="Fullscreen"
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : wrap.current?.requestFullscreen()
          }
        >
          <Maximize />
        </button>
      </div>
      {e.media === "image" ? (
        <Picture {...{ src, r, root }} />
      ) : e.media === "video" ? (
        <Movie {...{ src, r, root }} />
      ) : null}
      {(e.media === "audio" || r.segments) && (
        <Sound src={r.segments ? root + "track.wav" : src} r={r} root={root} />
      )}
    </div>
  );
}
