import { useState } from "react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { api, Row, save, useData } from "../lib/api";
function Chart({
  title,
  rows,
  x,
  y,
}: {
  title: string;
  rows: Row[];
  x: string;
  y: string;
}) {
  return (
    <div className="card">
      <small>{title}</small>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={rows}>
          <XAxis dataKey={x} type="number" domain={["dataMin", "dataMax"]} />
          <YAxis width={36} />
          <Tooltip contentStyle={{ background: "#131a26" }} />
          <Line dataKey={y} stroke="#06b6d4" isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export default function Research({ route }: { route: string }) {
  const mode =
    route === "training"
      ? "train"
      : route === "robustness"
        ? route
        : "evaluate";
  const files = useData("evidence");
  const [result, show] = useState<Row>(),
    [busy, set] = useState(false);
  return (
    <>
      <div className="row">
        {["evaluation", "robustness", "training"].map((k) => (
          <a className="button" key={k} href={"/research/" + k}>
            {k}
          </a>
        ))}
        <a href="/datasets">Datasets</a>
      </div>
      <form
        className="card"
        key={mode}
        onSubmit={async (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget);
          const samples = files
            .filter((e) => data.get(e.id))
            .map((e) => ({
              id: e.id,
              label: Number(data.get(e.id)),
              split: data.get(e.id + "s"),
              group: data.get(e.id + "g") || e.id,
            }));
          set(true);
          show(undefined);
          try {
            show(
              await api("research/" + mode, "POST", {
                samples,
                model: data.get("model"),
                threshold: data.get("threshold"),
                calibration: data.get("calibration"),
                transform: data.get("transform") || "jpeg",
                consent: data.has("consent"),
                epochs: data.get("epochs") || 50,
                learning_rate: data.get("lr") || 0.01,
              }),
            );
          } finally {
            set(false);
          }
        }}
      >
        <h2>
          {mode === "train"
            ? "Train a binary research head"
            : mode === "evaluate"
              ? "Detector evaluation"
              : "Robustness study"}
        </h2>
        <p>
          Use authorized labeled evidence. Supply source groups to keep related
          samples in one split. Each evaluated split needs both classes. Use
          pre-cropped faces or clear speech (first 4 s). Blank labels are
          excluded.
        </p>
        <div className="row">
          <label>
            Detector
            <select name="model">
              {[
                "image",
                "face",
                ...(mode === "robustness" ? [] : ["speech"]),
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Cutoff
            <input
              type="number"
              min=".01"
              max=".99"
              step=".01"
              name="threshold"
              defaultValue=".5"
            />
          </label>
          <label>
            Calibration
            <select name="calibration">
              {["none", "temperature", "isotonic", "platt"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {mode === "robustness" && (
            <select name="transform">
              {[
                "jpeg",
                "resize",
                "brightness",
                "contrast",
                "crop",
                "noise",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
        </div>
        {files.map((e) => (
          <div className="entry" key={e.id}>
            {e.filename}
            <input placeholder="Source group" name={e.id + "g"} />
            <select name={e.id}>
              <option value="">Exclude</option>
              <option value="0">Original</option>
              <option value="1">Synthetic / manipulated</option>
            </select>
            <select name={e.id + "s"}>
              <option>test</option>
              <option>validation</option>
              <option>train</option>
            </select>
          </div>
        ))}
        {!files.length && (
          <a href="/investigations">Upload labeled samples in a case first</a>
        )}
        {mode === "train" && (
          <>
            <p>
              CPU · 16-unit MLP over detector score and signal histogram. Export
              the best validation checkpoint with the result.
            </p>
            <div className="row">
              <label>
                Epochs
                <input type="number" defaultValue="50" name="epochs" />
              </label>
              <label>
                Learning rate
                <input type="number" step=".001" defaultValue=".01" name="lr" />
              </label>
            </div>
            <label>
              <input type="checkbox" required name="consent" />I have permission
              and authorize training on these samples.
            </label>
          </>
        )}
        <button className="primary" disabled={busy || !files.length}>
          {busy ? "Processing…" : "Run experiment"}
        </button>
      </form>
      {result && (
        <>
          <button onClick={() => save(result, "experiment")}>
            Export experiment
          </button>
          <div className="grid3">
            <Chart title="ROC" rows={result.raw.roc} x="fpr" y="tpr" />
            <Chart
              title="PRECISION / RECALL"
              rows={result.raw.pr}
              x="recall"
              y="precision"
            />
            <Chart
              title="RELIABILITY"
              rows={result.raw.reliability}
              x="score"
              y="fraction"
            />
          </div>
          {result.training && (
            <Chart
              title="TRAINING LOSS"
              rows={result.training.history}
              x="epoch"
              y="train_loss"
            />
          )}
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </>
      )}
    </>
  );
}
