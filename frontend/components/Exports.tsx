import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { jsonDownload, type Findings } from "../lib/findings";
export default function Exports({
  report,
  disabled = false,
}: {
  report: Findings;
  disabled?: boolean;
}) {
  const [pending, set] = useState(false),
    [error, warn] = useState(false);
  return (
    <>
      <button
        className="primary"
        disabled={disabled || pending}
        onClick={async () => {
          set(true);
          warn(false);
          try {
            const { pdfDownload } = await import("../lib/pdf");
            pdfDownload(report);
          } catch {
            warn(true);
          } finally {
            set(false);
          }
        }}
      >
        <FileText />
        {pending ? "Preparing PDF…" : "Download PDF"}
      </button>
      <button disabled={disabled} onClick={() => jsonDownload(report)}>
        <Download />
        Export JSON
      </button>
      {error && <p role="alert">PDF generation failed. Try the JSON export.</p>}
    </>
  );
}
