"use client";
import { useEffect, useState } from "react";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  Activity,
  LayoutDashboard,
  FolderOpen,
  ScanLine,
  Columns2,
  FileText,
  Camera,
  Cpu,
  FlaskConical,
  Terminal,
  Settings2,
  BookOpen,
  PanelLeft,
  Search,
  ChevronRight,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { client, api, Row, useData, useNotice, notify } from "../lib/api";
import { CaseList, CaseView, NewCase, JobList, ReportList } from "./Case";
import { Models, Playground, Compare, Settings, Live } from "./Tools";
const Research = dynamic(() => import("./Research"));
const nav: [string, string, typeof Activity][] = [
  ["dashboard", "Overview", LayoutDashboard],
  ["investigations", "Investigations", FolderOpen],
  ["analyze", "Analyze media", ScanLine],
  ["compare", "Compare", Columns2],
  ["live", "Live camera", Camera],
  ["jobs", "Processing queue", Activity],
  ["reports", "Reports", FileText],
  ["models", "Detectors", Cpu],
  ["research", "Research lab", FlaskConical],
  ["api-playground", "API playground", Terminal],
  ["settings", "Settings", Settings2],
  ["docs", "Field guide", BookOpen],
];
type Route = { section: string; id?: string };
function Body({ section: s, id }: Route) {
  const cases = useData("investigations"),
    jobs = useData("jobs", [] as Row[], true),
    reports = useData("reports");
  const stats = useData<Row>("stats", {}, true),
    models = useData("models");
  const run = useData<Row>(s === "results" && id ? "analyses/" + id : "", {});
  const e = useData<Row>(run.parent ? "evidence/" + run.parent : "", {});
  const [choice, set] = useState("");
  const cid = s === "results" ? e.parent : s === "investigations" ? id : choice;
  if (
    [
      "investigations",
      "results",
      "analyze",
      "forensics",
      "metadata",
      "provenance",
    ].includes(s)
  )
    return (
      <>
        <div className="row">
          <select
            aria-label="Select investigation"
            value={cid || ""}
            onChange={(ev) => {
              if (id && ["investigations", "results"].includes(s))
                location.href = "/investigations/" + ev.target.value;
              else set(ev.target.value);
            }}
          >
            <option value="">Select investigation</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {["image", "video", "audio"].map((kind) => (
            <a
              key={kind}
              className={"button " + (kind === id ? "selected" : "")}
              href={"/analyze/" + kind}
            >
              {kind} lab
            </a>
          ))}
          <a href="/metadata">Metadata</a>
          <a href="/provenance">Provenance</a>
        </div>
        {cid ? (
          <CaseView
            key={cid}
            id={cid}
            run={s === "results" ? id : undefined}
            focus={s}
          />
        ) : s === "results" ? (
          <p>Opening run…</p>
        ) : (
          <>
            {id && (
              <p>
                Choose a case and add {id} evidence to start. Modules follow the
                validated file type.
              </p>
            )}
            <NewCase />
            <CaseList cases={cases} />
          </>
        )}
      </>
    );
  if (s === "reports")
    return <ReportList rows={reports.filter((r) => !id || r.id === id)} />;
  if (s === "jobs") return <JobList rows={jobs} />;
  if (s === "models") return <Models id={id} />;
  if (s === "settings") return <Settings />;
  if (s === "compare") return <Compare />;
  if (s === "api-playground") return <Playground />;
  if (s === "live") return <Live />;
  if (["research", "datasets"].includes(s)) return <Research route={id || s} />;
  if (s === "docs" || s === "about")
    return (
      <div className="card guide">
        <small>DEEPTRACE / FIELD GUIDE</small>
        <h2>Investigate the digital. Understand the authentic.</h2>
        <h3>1. Preserve the source</h3>
        <p>
          Create a case in Investigations and drop an image, video or audio file
          into Evidence. Verify both hashes under Integrity. Use a one-hour case
          to limit retention.
        </p>
        <h3>2. Select independent tests</h3>
        <p>
          Check Detectors for installed models. Select a file and run analysis.
          Use the layer selector to inspect residuals, compression and model
          occlusion. Review timestamps and speech windows for time-based media.
          Unsampled frames remain unknown.
        </p>
        <h3>3. Contextualize each result</h3>
        <p>
          Missing tags and credentials are common. C2PA verification documents
          recorded history. Model responses can change with cropping,
          compression, unseen generators and demographic bias. Neither high nor
          low scores prove intent or authenticity. Avoid consequential decisions
          from these outputs.
        </p>
        <h3>4. Document your review</h3>
        <p>
          Save notes and export a case report. Check filenames, metadata and
          visuals for sensitive information before sharing. Deleting evidence
          removes associated reports.
        </p>
        <div className="row">
          <a href="/api/docs">OpenAPI</a>
          <a href="https://github.com/AmjadAzward/deep-trace">Source · MIT</a>
          <a href="/about">DeepTrace by Amjad Azward</a>
        </div>
      </div>
    );
  return (
    <>
      <div className="spread">
        <div>
          <small>WORKSPACE / SUMMARY</small>
          <h1>Investigation overview</h1>
        </div>
        <a className="button primary" href="/investigations">
          <Plus />
          New investigation
        </a>
      </div>
      <div className="stats">
        {[
          ["Investigations", stats.investigations],
          ["Files analyzed", stats.files],
          ["Completed jobs", stats.jobs?.Completed ?? 0],
          ["In progress", stats.active],
          ["Detectors", stats.models],
          ["Reports", stats.reports],
        ].map(([k, v]) => (
          <div className="card" key={k}>
            <p>{k}</p>
            <strong>{v ?? "—"}</strong>
          </div>
        ))}
      </div>
      <div className="grid2">
        <CaseList cases={cases.slice(0, 6)} />
        <div className="card">
          <small>DETECTOR AVAILABILITY</small>
          {models.map((m) => (
            <a className="entry" key={m.id} href={"/models/" + m.id}>
              <Cpu />
              <b>{m.name}</b>
              <code>{m.status}</code>
            </a>
          ))}
        </div>
      </div>
      <div className="row">
        {["image", "video", "audio"].map((m) => (
          <a key={m} className="button" href={"/analyze/" + m}>
            {m} · {stats.media?.[m] || 0} completed
          </a>
        ))}
      </div>
      <JobList rows={jobs.slice(0, 6)} />
      <ReportList rows={reports.slice(0, 3)} />
    </>
  );
}
function Shell(props: Route) {
  const [collapsed, toggle] = useState(false),
    [search, set] = useState<string | null>(null);
  const message = useNotice((s) => s.message);
  const access = useQuery({
    queryKey: ["access"],
    queryFn: () => api("stats"),
  });
  const health = useData<Row>("health", {});
  useEffect(() => {
    const errors = (e: PromiseRejectionEvent) => {
      e.preventDefault();
      notify(e.reason?.message || "Request failed");
    };
    const shortcut = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(null);
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        set("");
      }
    };
    window.addEventListener("unhandledrejection", errors);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("unhandledrejection", errors);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);
  return (
    <div className={"shell " + (collapsed ? "collapsed" : "")}>
      <aside>
        <a className="brand" href="/">
          <img src="/mark.svg" alt="" />
          DeepTrace
        </a>
        {nav.map(([k, t, I], i) => (
          <div key={k}>
            {[0, 5, 7, 10].includes(i) && (
              <small>
                {
                  (
                    {
                      0: "WORKSPACE",
                      5: "ACTIVITY",
                      7: "LABORATORY",
                      10: "SYSTEM",
                    } as Row
                  )[i]
                }
              </small>
            )}
            <a
              title={t}
              className={props.section === k ? "selected" : ""}
              href={"/" + k}
            >
              <I />
              {t}
            </a>
          </div>
        ))}
      </aside>
      <div className="content">
        <header>
          <button title="Toggle navigation" onClick={() => toggle(!collapsed)}>
            <PanelLeft />
          </button>
          <a href="/dashboard">Workspace</a>
          <ChevronRight />
          {props.section}
          <button className="search" onClick={() => set("")}>
            <Search />
            Jump to <code>⌘ K</code>
          </button>
          <code>
            <ShieldCheck /> {health.worker || "Offline"}
          </code>
        </header>
        <motion.main initial={{ opacity: 0.7 }} animate={{ opacity: 1 }}>
          {access.isPending ? (
            <p>Connecting…</p>
          ) : access.error ? (
            <form
              className="card"
              onSubmit={async (e) => {
                e.preventDefault();
                await api(
                  "session",
                  "POST",
                  {},
                  String(new FormData(e.currentTarget).get("key")),
                );
                location.reload();
              }}
            >
              <h3>{access.error.message}</h3>
              <p>
                Use your private workspace key. Uploaded files are stored on the
                configured server until deletion or case expiry.
              </p>
              <a href="/browser">
                Inspect a file in this tab without uploading
              </a>
              <input type="password" placeholder="API key" name="key" />
              <button>Connect</button>
            </form>
          ) : (
            <Body {...props} />
          )}
        </motion.main>
      </div>
      {search !== null && (
        <div className="shade" onClick={() => set(null)}>
          <div className="card" onClick={(e) => e.stopPropagation()}>
            <input
              autoFocus
              placeholder="Find a tool…"
              value={search}
              onChange={(e) => set(e.target.value)}
            />
            {nav
              .filter(([, t]) => t.toLowerCase().includes(search.toLowerCase()))
              .map(([k, t, I]) => (
                <a className="entry" key={k} href={"/" + k}>
                  <I />
                  {t}
                </a>
              ))}
          </div>
        </div>
      )}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </div>
  );
}
export default function Workstation(props: Route) {
  return (
    <QueryClientProvider client={client}>
      <Shell {...props} />
    </QueryClientProvider>
  );
}
