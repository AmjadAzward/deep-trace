import type { Prediction } from "../components/Detector";
export type Findings = {
  created: string;
  name: string;
  bytes: number;
  type: string;
  sha256: string;
  view?: string;
  dimensions?: string;
  capture?: string;
  rgbHistogram?: number[][];
  prediction?: Prediction;
  firstChannel?: Record<string, number>;
  notes?: { seconds: number | null; text: string; view: string }[];
  limitations: string;
};
export function jsonDownload(report: Findings) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
  );
  a.download = "deeptrace-" + report.sha256.slice(0, 12) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
