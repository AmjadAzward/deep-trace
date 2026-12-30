import { useEffect, useRef, useState } from "react";
import {
  Archive,
  Bookmark,
  FileDown,
  UploadCloud,
  Scan,
  Trash2,
  CheckCircle,
  Plus,
  Pencil,
  FileSearch,
} from "lucide-react";
import {
  api,
  useData,
  Row,
  upload,
  notify,
  client,
  base,
  stamp,
  artifacts,
  save,
  fileURL,
} from "../lib/api";
import Viewer, { Score, Faces } from "./Viewer";
export const active = (j: Row) =>
  !["Completed", "Cancelled", "Failed", "Interrupted"].includes(j.status);
export function NewCase() {
  return (
    <form
      className="card row"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const c = await api("investigations", "POST", {
          name: data.get("name"),
          description: data.get("description"),
          retention_hours: data.has("temp") ? 1 : 0,
        });
        location.href = "/investigations/" + c.id;
      }}
    >
      <input
        required
        name="name"
        placeholder="Investigation name"
        maxLength={100}
      />
      <input name="description" placeholder="Description (optional)" />
      <label>
        <input type="checkbox" name="temp" />
        Delete after 1 hour
      </label>
      <button className="primary">
        <Plus />
        Create case
      </button>
    </form>
  );
}
export function CaseList({ cases }: { cases: Row[] }) {
  return (
    <div className="card">
      <div className="spread">
        <small>INVESTIGATIONS</small>
        <code>{cases.length} cases</code>
      </div>
      {cases.map((c) => (
        <a key={c.id} className="entry" href={"/investigations/" + c.id}>
          <FileSearch />
          <div>
            <b>{c.name}</b>
            <p>{c.description || "No description"}</p>
          </div>
          <code>{c.archived ? "Archived" : stamp(c.updated)}</code>
        </a>
      ))}
      {!cases.length && (
        <p>Create your first case to keep files, results and notes together.</p>
      )}
    </div>
  );
}
export function JobList({ rows }: { rows: Row[] }) {
  return (
    <div className="card">
      <small>ANALYSIS JOBS</small>
      {rows.map((j) => (
        <div className="entry" key={j.id}>
          <Scan />
          <a href={"/results/" + j.id}>
            <b>{j.filename}</b>
            <p>
              {j.mode} · {j.id.slice(0, 8)} · {j.elapsed?.toFixed(2) ?? "—"} s
            </p>
            {j.error}
          </a>
          <code>
            {j.status} {j.total && j.processed + "/" + j.total}
          </code>
          <button
            onClick={() =>
              api(
                "jobs/" + j.id + "/" + (active(j) ? "cancel" : "retry"),
                "POST",
              )
            }
          >
            {active(j) ? "Cancel" : "Re-run"}
          </button>
        </div>
      ))}
      {!rows.length && <p>Start an analysis to see its progress here.</p>}
    </div>
  );
}
export function ReportList({ rows }: { rows: Row[] }) {
  return (
    <div className="card">
      <small>REPORT LIBRARY</small>
      {rows.map((r) => (
        <div className="entry" key={r.id}>
          <FileDown />
          <a href={"/reports/" + r.id}>
            {r.name}
            <p>{stamp(r.created)}</p>
          </a>
          <div className="row">
            {["pdf", "html", "json", "csv"].map((f) => (
              <a
                className="button"
                key={f}
                href={base + "reports/" + r.id + "/download?format=" + f}
              >
                {f.toUpperCase()}
              </a>
            ))}
          </div>
          <button
            title="Delete report"
            onClick={() =>
              confirm("Delete this report?") && api("reports/" + r.id, "DELETE")
            }
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {!rows.length && (
        <p>No reports yet. Generate a snapshot from an investigation.</p>
      )}
    </div>
  );
}
function ReportForm({ id }: { id: string }) {
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const r = await api("reports", "POST", {
          investigation_id: id,
          investigator: fd.get("investigator"),
          notes: fd.has("notes"),
          metadata: fd.has("metadata"),
          visuals: fd.has("visuals"),
          faces: fd.has("faces"),
        });
        location.href = "/reports/" + r.id;
      }}
    >
      <input name="investigator" placeholder="Investigator (optional)" />
      <p>
        Include sensitive material only with permission. Visuals can show faces.
      </p>
      {["notes", "metadata", "faces", "visuals"].map((k) => (
        <label key={k}>
          <input type="checkbox" name={k} />
          {k}
        </label>
      ))}
      <button>
        <FileDown />
        Generate report
      </button>
    </form>
  );
}
function Run({ e, settings }: { e: Row; settings: Row }) {
  const models = useData("models");
  const [busy, set] = useState(false);
  const image = e.media === "image",
    audio = e.media === "audio";
  return (
    <form
      onSubmit={async (ev) => {
        ev.preventDefault();
        set(true);
        const data = new FormData(ev.currentTarget);
        const cfg: Row = {
          evidence_id: e.id,
          models: data.getAll("model"),
          faces: data.has("faces"),
          explain: data.has("explain"),
          audio: data.has("audio"),
          temporal: data.has("temporal"),
        };
        for (const [k, v] of data)
          if (k !== "model" && v !== "on") cfg[k] = Number(v);
        try {
          const j = await api("analyze/" + e.media, "POST", cfg);
          location.href = "/results/" + j.id;
        } finally {
          set(false);
        }
      }}
    >
      <small>ANALYSIS MODULES</small>
      {models
        .filter((m) =>
          image ? m.id !== "speech" : audio ? m.id === "speech" : true,
        )
        .map((m) => (
          <label key={m.id}>
            <input
              type="checkbox"
              name="model"
              value={m.id}
              disabled={m.status !== "Verified"}
              defaultChecked={m.status === "Verified"}
            />
            {m.id} · {m.status}
          </label>
        ))}
      {!audio && (
        <label>
          <input type="checkbox" name="faces" defaultChecked />
          Face regions
        </label>
      )}
      {image && (
        <label>
          <input type="checkbox" name="explain" />
          Occlusion maps
        </label>
      )}
      {e.media === "video" && (
        <>
          <label>
            <input type="checkbox" name="temporal" defaultChecked />
            Motion indicators
          </label>
          <label>
            <input type="checkbox" name="audio" defaultChecked />
            Audio track
          </label>
        </>
      )}
      <details>
        <summary>Parameters</summary>
        {[
          ["threshold", 0.5, 0, 1, 0.01],
          ...(!audio ? [["resolution", 960, 128, 1600, 1]] : []),
          ...(image
            ? [
                ["quality", 90, 20, 100, 1],
                ["similarity", 0.89, 0.6, 1, 0.01],
              ]
            : []),
          ...(e.media === "video"
            ? [
                ["interval", 2, 0.2, 60, 0.1],
                ["max_frames", 10, 1, 80, 1],
              ]
            : []),
          ...(!image
            ? [
                ["segment", 4, 1, 4, 0.5],
                ["overlap", 0.5, 0, 0.8, 0.05],
              ]
            : []),
        ].map(([k, v, min, max, step]) => (
          <label className="spread" key={k}>
            {String(k).replace("_", " ")}
            <input
              name={String(k)}
              type="number"
              defaultValue={settings[k] ?? v}
              min={min}
              max={max}
              step={step}
            />
          </label>
        ))}
        {!image && (
          <>
            <label>
              Sample rate
              <select name="sample_rate" defaultValue={16000}>
                {[8000, 16000, 32000, 48000].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Window
              <select name="window" defaultValue={512}>
                {[256, 512, 1024, 2048].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </>
        )}
      </details>
      <button disabled={busy} className="primary wide">
        <Scan />
        {busy ? "Submitting…" : "Run analysis"}
      </button>
    </form>
  );
}
export function Inspector({
  e,
  job,
  focus,
}: {
  e: Row;
  job?: Row;
  focus?: string;
}) {
  const r = job?.result;
  return (
    <div className="card inspector">
      <small>FINDINGS</small>
      {job && (
        <>
          <div className="spread">
            <b>{job.status}</b>
            <code>{job.elapsed?.toFixed(2)} s</code>
          </div>
          <p>{job.error}</p>
        </>
      )}
      {r && (
        <>
          <Score p={r.prediction} />
          {Object.entries(r.indicators || {}).map(([k, v]: any) => (
            <p key={k}>
              {k} · {v.elevated}/{v.examined} elevated
              <br />
              {v.limitations}
            </p>
          ))}
          {!Object.keys(r.indicators || {}).length && (
            <p>Insufficient evidence for a detector result.</p>
          )}
          <p>{r.face_status}</p>
          <Faces root={artifacts(job!.id)} rows={r.faces} />
          <button onClick={() => save(job, "analysis")}>Export analysis</button>
        </>
      )}
      <details open={focus === "provenance"}>
        <summary>Content credentials</summary>
        <p>C2PA · {e.provenance.status}</p>
        <pre>{JSON.stringify(e.provenance, null, 2)}</pre>
        <p>Credentials describe provenance. Absence is inconclusive.</p>
      </details>
      <details open={focus === "metadata"}>
        <summary>Metadata</summary>
        <pre>{JSON.stringify(e.metadata, null, 2)}</pre>
        <p>Tags can be edited or removed. Location fields are filtered.</p>
      </details>
      <details>
        <summary>Integrity</summary>
        <code>
          {e.id}
          <br />
          {e.size} bytes
          <br />
          SHA-256 {e.sha256}
          <br />
          SHA-512 {e.sha512}
        </code>
        <button
          onClick={async () =>
            notify(
              (await api("evidence/" + e.id + "/verify-integrity", "POST"))
                .verified
                ? "Hashes match"
                : "Integrity check failed",
            )
          }
        >
          Verify hashes
        </button>
        <a href={fileURL(e.id)} download={e.filename}>
          Download original
        </a>
      </details>
      {job && (
        <details>
          <summary>Run details</summary>
          <pre>{JSON.stringify(job, null, 2)}</pre>
        </details>
      )}
      <p>
        Scores are uncalibrated. Review original context, compression and
        quality before drawing conclusions.
      </p>
    </div>
  );
}
export function CaseView({
  id,
  run,
  focus,
}: {
  id: string;
  run?: string;
  focus?: string;
}) {
  const c = useData<Row>("investigations/" + id, {}),
    evidence = useData("evidence?parent=" + id),
    settings = useData<Row>("settings", {});
  const [selected, select] = useState(""),
    [progress, set] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const current = useData<Row>(run ? "analyses/" + run : "", {});
  const e =
    evidence.find((x) => x.id === (selected || current.parent)) || evidence[0];
  const runs = useData(e ? "jobs?parent=" + e.id : "", [], true) as Row[];
  const uid = !selected && run ? run : runs[0]?.id;
  const job = useData<Row>(uid ? "analyses/" + uid : "", {});
  const logs = useData("activity?parent=" + id);
  useEffect(() => {
    if (!uid || !job.status || !active(job)) return;
    const s = new EventSource(base + "jobs/" + uid + "/events");
    s.onmessage = (ev) => {
      if (!active(JSON.parse(ev.data))) s.close();
      void client.invalidateQueries({ queryKey: ["analyses/" + uid] });
    };
    s.onerror = () => s.close();
    return () => s.close();
  }, [uid, job.status]);
  async function send(files: FileList | null) {
    if (!files) return;
    set(0);
    try {
      for (const file of Array.from(files)) {
        const row = await upload(id, file, set);
        select(row.id);
        notify(
          row.duplicate
            ? "Duplicate detected · original preserved"
            : "Evidence added",
        );
      }
    } finally {
      set(-1);
      if (input.current) input.current.value = "";
    }
  }
  const update = (changes: Row) =>
    api("investigations/" + id, "PATCH", changes);
  if (!c.id) return <p>Loading investigation…</p>;
  return (
    <>
      <div className="spread">
        <div>
          <small>CASE / {id.slice(0, 8)}</small>
          <h2>{c.name}</h2>
        </div>
        <div className="row">
          <button
            title="Rename"
            onClick={() => {
              const name = prompt("Case name", c.name);
              if (name) void update({ name });
            }}
          >
            <Pencil />
          </button>
          <button onClick={() => update({ archived: !c.archived })}>
            <Archive />
            {c.archived ? "Restore" : "Archive"}
          </button>
          <button
            title="Delete case"
            onClick={async () => {
              if (confirm("Delete this case, its evidence and reports?")) {
                await api("investigations/" + id, "DELETE");
                location.href = "/investigations";
              }
            }}
          >
            <Trash2 />
          </button>
        </div>
      </div>
      <div className="work">
        <div className="card sidebar">
          <small>EVIDENCE / {evidence.length}</small>
          {evidence.map((item) => (
            <button
              className={"file " + (item.id === e?.id ? "selected" : "")}
              key={item.id}
              onClick={() => select(item.id)}
            >
              {item.bookmark && <Bookmark />}
              {item.filename}
            </button>
          ))}
          <input
            type="file"
            multiple
            hidden
            ref={input}
            onChange={(ev) => send(ev.target.files)}
          />
          <button
            className="drop"
            onClick={() => input.current?.click()}
            onDragOver={(ev) => ev.preventDefault()}
            onDrop={(ev) => {
              ev.preventDefault();
              void send(ev.dataTransfer.files);
            }}
          >
            <UploadCloud />
            {progress >= 0 ? progress + "%" : "Drop or add files"}
          </button>
          {e && (
            <>
              <div className="row">
                <button
                  title="Bookmark"
                  onClick={() =>
                    api(
                      "evidence/" + e.id + "?bookmark=" + !e.bookmark,
                      "PATCH",
                    )
                  }
                >
                  <Bookmark fill={e.bookmark ? "currentColor" : "none"} />
                </button>
                <button
                  title="Remove evidence"
                  onClick={() =>
                    confirm(
                      "Remove this file, analyses and all case reports?",
                    ) && api("evidence/" + e.id, "DELETE")
                  }
                >
                  <Trash2 />
                </button>
              </div>
              {e.duplicate && <p>Duplicate evidence detected</p>}
              <Run e={e} settings={settings} key={e.id + settings.quality} />
            </>
          )}
        </div>
        <div className="stack">
          {e ? (
            <>
              <Viewer e={e} job={job} key={e.id + uid + job.status} />
              {runs.length > 0 && (
                <div className="card">
                  <small>RUN HISTORY</small>
                  {runs.map((j) => (
                    <a className="entry" key={j.id} href={"/results/" + j.id}>
                      <CheckCircle />
                      {stamp(j.created)} · {j.status}
                    </a>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="card empty">
              <FileSearch />
              <h2>Add evidence to begin</h2>
              <p>
                Images, video and audio stay on the configured server. Original
                files are preserved.
              </p>
            </div>
          )}
          <div className="card">
            <small>INVESTIGATION NOTES</small>
            <form
              onSubmit={async (ev) => {
                ev.preventDefault();
                await update({
                  notes: new FormData(ev.currentTarget).get("notes"),
                });
                notify("Notes saved");
              }}
            >
              <textarea
                rows={3}
                name="notes"
                defaultValue={c.notes}
                placeholder="Record observations or timestamps…"
              />
              <button>Save notes</button>
            </form>
            <details>
              <summary>Activity</summary>
              {logs.map((l) => (
                <p key={l.id}>
                  {stamp(l.created)} · {l.event}
                </p>
              ))}
            </details>
          </div>
        </div>
        <div className="stack">
          {e && (
            <Inspector e={e} focus={focus} job={job.id ? job : undefined} />
          )}
          <div className="card">
            <small>CASE REPORT</small>
            <ReportForm id={id} />
          </div>
        </div>
      </div>
    </>
  );
}
