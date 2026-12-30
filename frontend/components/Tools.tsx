import { useState, useEffect, useRef } from "react";
import {
  api,
  useData,
  Row,
  base,
  notify,
  artifacts,
  fileURL,
} from "../lib/api";
import { Score, Histogram } from "./Viewer";
import { Inspector } from "./Case";
export function Models({ id }: { id?: string }) {
  const models = useData("models");
  const [busy, set] = useState("");
  return (
    <div className="grid3">
      {models
        .filter((m) => !id || m.id === id)
        .map((m) => (
          <div className="card" key={m.id}>
            <small>{m.status}</small>
            <h3>
              <a href={"/models/" + m.id}>{m.name}</a>
            </h3>
            <p>
              {m.id} · {m.license} · {(m.bytes / 1e6).toFixed(1)} MB
            </p>
            <p>
              {m.input}
              <br />
              {m.runtime}
            </p>
            <p>{m.limitations}</p>
            <a href={"https://huggingface.co/" + m.source}>
              Checkpoint source ↗
            </a>
            <details>
              <summary>Manifest</summary>
              <pre>{JSON.stringify(m, null, 2)}</pre>
            </details>
            <div className="row">
              {(m.status === "Not installed"
                ? ["install"]
                : [
                    "verify",
                    m.status === "Disabled" ? "activate" : "disable",
                    "remove",
                  ]
              ).map((a) => (
                <button
                  disabled={!!busy}
                  key={a}
                  onClick={async () => {
                    if (
                      ["install", "remove"].includes(a) &&
                      !confirm(
                        a +
                          " " +
                          m.name +
                          " (" +
                          (m.bytes / 1e6).toFixed(1) +
                          " MB)?",
                      )
                    )
                      return;
                    set(m.id + a);
                    try {
                      const v = await api("models/" + m.id + "/" + a, "POST");
                      notify(v.status);
                    } finally {
                      set("");
                    }
                  }}
                >
                  {busy === m.id + a ? "Working…" : a}
                </button>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
export function Settings() {
  const sys = useData<Row>("system", {}),
    cfg = useData<Row>("settings", {});
  return (
    <div className="grid2">
      <form
        key={cfg.resolution}
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          await api("settings", "PATCH", data);
          notify("Preferences saved");
        }}
      >
        <h3>Analysis defaults</h3>
        {Object.keys(cfg).map((k) => (
          <label key={k}>
            {k}
            <input type="number" step="any" name={k} defaultValue={cfg[k]} />
          </label>
        ))}
        <button>Save defaults</button>
        <button
          type="button"
          onClick={async () => {
            await api("session", "DELETE");
            location.reload();
          }}
        >
          Clear session
        </button>
      </form>
      <div className="card">
        <small>RUNTIME</small>
        <pre>{JSON.stringify(sys, null, 2)}</pre>
      </div>
    </div>
  );
}
export function Live() {
  const video = useRef<HTMLVideoElement>(null);
  const [on, set] = useState(false),
    [delay, rate] = useState(3),
    [result, show] = useState<Row>({});
  const media = useRef<MediaStream | null>(null);
  function stop() {
    media.current?.getTracks().forEach((t) => t.stop());
    media.current = null;
    set(false);
    show({});
  }
  useEffect(
    () => () => {
      media.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => {
    if (!on) return;
    let pending = false,
      alive = true;
    const timer = setInterval(() => {
      const v = video.current;
      if (!v?.videoWidth || pending) return;
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = (640 * v.videoHeight) / v.videoWidth;
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      pending = true;
      c.toBlob(async (b) => {
        if (!b || !alive) return;
        const fd = new FormData();
        fd.append("file", b, "camera.jpg");
        const start = performance.now();
        try {
          const data = await api("live", "POST", fd);
          if (alive)
            show({ ...data, latency: Math.round(performance.now() - start) });
        } catch {
          stop();
          notify("Camera analysis unavailable");
        } finally {
          pending = false;
        }
      }, "image/jpeg");
    }, delay * 1000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [on, delay]);
  return (
    <div className="card">
      <p>
        Experimental · Camera snapshots go to your local server for processing
        and are discarded. No liveness or identity verification.
      </p>
      <video autoPlay playsInline muted ref={video} />
      <div className="row">
        <button
          onClick={async () => {
            if (on) return stop();
            const stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
            if (!video.current) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            media.current = stream;
            video.current.srcObject = stream;
            set(true);
          }}
        >
          {on ? "Stop" : "Start camera"}
        </button>
        <label>
          Interval (s)
          <select value={delay} onChange={(e) => rate(+e.target.value)}>
            {[1, 3, 5, 10].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <Score p={result.prediction} />
      {result.latency && (
        <p>
          {result.latency} ms · {result.face_status}
        </p>
      )}
      <pre>{JSON.stringify(result.faces, null, 2)}</pre>
    </div>
  );
}
function Side({ e, zoom }: { e: Row; zoom: number }) {
  const runs = useData("jobs?parent=" + e.id);
  const [run, set] = useState("");
  const job = useData<Row>(
    run || runs.length ? "analyses/" + (run || runs[0]?.id) : "",
    {},
  );
  const r = job.result;
  return (
    <div className="stack">
      <div className="card">
        <h3>{e.filename}</h3>
        <select value={run} onChange={(ev) => set(ev.target.value)}>
          {runs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.created}
            </option>
          ))}
        </select>
        <div className="stage">
          {e.media === "image" ? (
            <img
              style={{ minWidth: zoom + "%" }}
              src={fileURL(e.id)}
              alt={e.filename}
            />
          ) : e.media === "audio" ? (
            <audio controls src={fileURL(e.id)} />
          ) : (
            <video controls src={fileURL(e.id)} />
          )}
        </div>
        <Histogram bins={r?.histogram} />
        {r?.segments && (
          <img src={artifacts(job.id) + "spectrogram.png"} alt="Spectrogram" />
        )}
        {r?.explanation && (
          <img src={artifacts(job.id) + r.explanation.file} alt="Attribution" />
        )}
      </div>
      <Inspector e={e} job={job.id ? job : undefined} />
    </div>
  );
}
export function Compare() {
  const rows = useData("evidence");
  const [left, l] = useState(""),
    [right, r] = useState(""),
    [zoom, z] = useState(100),
    [diff, show] = useState<Row>({});
  const panel = useRef<HTMLDivElement>(null);
  const a = rows.find((x) => x.id === left),
    b = rows.find((x) => x.id === right);
  return (
    <>
      <div className="row">
        {[left, right].map((v, i) => (
          <select
            key={i}
            value={v}
            onChange={(e) => {
              show({});
              (i ? r : l)(e.target.value);
            }}
          >
            <option value="">Select evidence</option>
            {rows.map((e) => (
              <option key={e.id} value={e.id}>
                {e.filename} · {e.id.slice(0, 6)}
              </option>
            ))}
          </select>
        ))}
        <label>
          Zoom
          <input
            type="range"
            min="100"
            max="400"
            value={zoom}
            onChange={(e) => z(+e.target.value)}
          />
        </label>
        <button
          disabled={!a || !b}
          onClick={async () =>
            show(await api("compare", "POST", { left, right }))
          }
        >
          Compare
        </button>
        <button
          onClick={() =>
            panel.current?.querySelectorAll("video,audio").forEach((el) => {
              const m = el as HTMLMediaElement;
              m.currentTime = 0;
              void m.play();
            })
          }
        >
          Play together
        </button>
      </div>
      <p>Unaligned files · Differences alone cannot establish manipulation.</p>
      <div className="grid2" ref={panel}>
        {a && <Side key={"left" + left} e={a} zoom={zoom} />}
        {b && <Side key={"right" + right} e={b} zoom={zoom} />}
      </div>
      {diff.same_digest !== undefined && (
        <p>
          {diff.same_digest ? "Matching" : "Different"} SHA-256 ·{" "}
          {diff.normalization}
        </p>
      )}
      {diff.difference && (
        <img
          src={"data:image/png;base64," + diff.difference}
          alt="Absolute pixel difference"
        />
      )}
    </>
  );
}
export function Playground() {
  const [op, set] = useState("GET health"),
    [body, edit] = useState("{}"),
    [output, result] = useState(""),
    [key, auth] = useState("");
  const [method, path] = op.split(" ");
  const url = base + path;
  const file = useRef<HTMLInputElement>(null);
  const sample =
    method === "GET"
      ? ""
      : path === "evidence/upload"
        ? " -F file=@sample.png -F investigation_id=CASE_ID"
        : " -H 'Content-Type: application/json' -d '" +
          body.replaceAll("'", "'\\''") +
          "'";
  const code =
    "curl -X " +
    method +
    " " +
    url +
    ' -H "X-API-Key: $KEY"' +
    sample +
    "\n\nfetch(" +
    JSON.stringify(url) +
    ', {method:"' +
    method +
    '", headers:{"X-API-Key":key,"Content-Type":"application/json"}' +
    (method === "GET" ? "" : ", body:JSON.stringify(" + body + ")") +
    '})\n\nrequests.request("' +
    method +
    '", base_url+"' +
    url +
    '", headers={"X-API-Key":key}' +
    (method === "GET"
      ? ""
      : ", json=json.loads(" + JSON.stringify(body) + ")") +
    ")";
  return (
    <div className="grid2">
      <div className="card">
        <select value={op} onChange={(e) => set(e.target.value)}>
          {[
            "GET health",
            "GET system",
            "GET stats",
            "GET investigations",
            "GET evidence",
            "GET jobs",
            "GET models",
            "POST investigations",
            "POST evidence/upload",
            "POST analyze/image",
            "POST analyze/video",
            "POST analyze/audio",
            "POST reports",
            "POST compare",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          type="password"
          value={key}
          onChange={(e) => auth(e.target.value)}
          placeholder="API key (optional)"
        />
        {path === "evidence/upload" && <input type="file" ref={file} />}
        <textarea
          aria-label="JSON body"
          value={body}
          onChange={(e) => edit(e.target.value)}
          rows={6}
        />
        <button
          className="primary"
          onClick={async () => {
            let data: FormData | undefined;
            if (file.current?.files?.[0]) {
              data = new FormData();
              data.append("file", file.current.files[0]);
              data.append(
                "investigation_id",
                JSON.parse(body).investigation_id,
              );
            }
            const start = performance.now(),
              resp = await fetch(url, {
                method,
                headers: {
                  ...(key ? { "x-api-key": key } : {}),
                  ...(!data ? { "content-type": "application/json" } : {}),
                },
                body: method === "GET" ? undefined : data || body,
              });
            result(
              resp.status +
                " · " +
                Math.round(performance.now() - start) +
                " ms\n" +
                JSON.stringify(await resp.json(), null, 2),
            );
          }}
        >
          Execute
        </button>
        <pre>{code}</pre>
        <button onClick={() => navigator.clipboard.writeText(code)}>
          Copy examples
        </button>
      </div>
      <div className="card">
        <button onClick={() => navigator.clipboard.writeText(output)}>
          Copy response
        </button>
        <pre>{output}</pre>
      </div>
    </div>
  );
}
