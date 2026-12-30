import { openDB, type DBSchema } from "idb";
import { useEffect, useState } from "react";
import { Archive, Trash2 } from "lucide-react";
import type { Findings } from "../lib/findings";
import Exports from "./Exports";

type Entry = { id: string; report: Findings };
interface HistoryDB extends DBSchema {
  history: { key: string; value: Entry };
}
async function historyDB() {
  return openDB<HistoryDB>("deeptrace-local", 1, {
    upgrade(db) {
      db.createObjectStore("history", { keyPath: "id" });
    },
  });
}
const event = "deeptrace-history-updated";
export function SaveSnapshot({
  report,
  disabled,
}: {
  report: Findings;
  disabled: boolean;
}) {
  const [saving, busy] = useState(false),
    [message, tell] = useState("");
  async function save() {
    busy(true);
    try {
      const db = await historyDB();
      try {
        await db.add("history", { id: crypto.randomUUID(), report });
      } finally {
        db.close();
      }
      window.dispatchEvent(new Event(event));
      tell(
        "Saved in local history " +
          (report.notes?.length ? "with notes." : "without notes."),
      );
    } catch {
      tell("Local storage unavailable. Download a copy instead.");
    } finally {
      busy(false);
    }
  }
  return (
    <>
      <button disabled={saving || disabled} onClick={save}>
        <Archive />
        Save locally
      </button>
      <span role="status">{message}</span>
    </>
  );
}
export default function LocalHistory() {
  const [rows, setRows] = useState<Entry[]>([]),
    [filter, search] = useState(""),
    [error, warn] = useState("");
  useEffect(() => {
    let revision = 0;
    async function refresh() {
      const ticket = ++revision;
      try {
        const db = await historyDB();
        try {
          const result = await db.getAll("history");
          if (ticket === revision)
            setRows(
              result.sort((a, b) =>
                b.report.created.localeCompare(a.report.created),
              ),
            );
        } finally {
          db.close();
        }
      } catch {
        warn("This browser cannot read local history.");
      }
    }
    void refresh();
    window.addEventListener(event, refresh);
    window.addEventListener("focus", refresh);
    return () => {
      revision++;
      window.removeEventListener(event, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  async function remove(id: string) {
    if (!confirm("Delete this saved investigation from this browser?")) return;
    try {
      const db = await historyDB();
      try {
        await db.delete("history", id);
      } finally {
        db.close();
      }
      window.dispatchEvent(new Event(event));
    } catch {
      warn("Could not delete this entry.");
    }
  }
  const visible = rows.filter(({ report: r }) =>
    [r.name, r.sha256, r.type, ...(r.notes || []).map((n) => n.text)]
      .join(" ")
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );
  return (
    <section className="card">
      <div className="spread">
        <h3>Local history</h3>
        <code>{rows.length} saved</code>
      </div>
      <p>
        Save a snapshot to revisit measurements on this browser. Original media
        is excluded. Anyone with access to this browser profile can read the
        history. Clearing site data removes it.
      </p>
      {error && <p role="alert">{error}</p>}
      {!!rows.length && (
        <input
          className="wide"
          placeholder="Find a filename, note or SHA-256"
          aria-label="Search local history"
          type="search"
          value={filter}
          onChange={(e) => search(e.target.value)}
        />
      )}
      {!!rows.length && !visible.length && <p>No matching snapshots.</p>}
      {visible.map(({ id, report: r }) => (
        <details key={id}>
          <summary>
            {r.name} · {new Date(r.created).toLocaleString()} ·{" "}
            {r.view || r.type}
          </summary>
          <code>SHA-256 · {r.sha256}</code>
          <p>
            {r.bytes.toLocaleString()} bytes ·{" "}
            {r.dimensions || r.capture || r.type}
          </p>
          {r.firstChannel && (
            <pre>{JSON.stringify(r.firstChannel, null, 2)}</pre>
          )}
          {r.prediction && (
            <p>
              {r.prediction.model} · Uncalibrated score{" "}
              {r.prediction.score.toFixed(4)} · {r.prediction.inferenceMs} ms
            </p>
          )}
          {r.notes?.map((n, i) => (
            <p key={i}>
              {n.seconds === null ? n.view : n.seconds.toFixed(2) + " s"} ·{" "}
              {n.text}
            </p>
          ))}
          <div className="row">
            <Exports report={r} />
            <button onClick={() => remove(id)}>
              <Trash2 />
              Delete snapshot
            </button>
          </div>
        </details>
      ))}
    </section>
  );
}
