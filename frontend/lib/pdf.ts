import { jsPDF } from "jspdf";
import type { Findings } from "./findings";
export function pdfDownload(r: Findings) {
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  doc.setProperties({ title: "DeepTrace investigation", author: "DeepTrace" });
  let y = 0;
  function header() {
    doc.setFillColor("#0d1727").rect(0, 0, 596, 75, "F");
    doc
      .setTextColor("#22d3ee")
      .setFont("helvetica", "bold")
      .setFontSize(20)
      .text("DeepTrace", 40, 45);
    doc
      .setTextColor("#ffffff")
      .setFontSize(11)
      .text("BROWSER INVESTIGATION", 555, 43, { align: "right" });
    doc
      .setTextColor("#526678")
      .setFontSize(9)
      .text(
        "Evidence " + r.sha256.slice(0, 12) + "   /   " + r.created,
        40,
        814,
      );
    doc.text(String(doc.getNumberOfPages()), 555, 814, { align: "right" });
    y = 105;
  }
  function space(h: number) {
    if (y + h > 790) {
      doc.addPage();
      header();
    }
  }
  function section(label: string) {
    space(60);
    y += 10;
    doc
      .setTextColor("#007687")
      .setFont("helvetica", "bold")
      .setFontSize(12)
      .text(label, 40, y);
    y += 19;
  }
  function line(text: string) {
    doc.setFont("helvetica", "normal").setFontSize(11);
    for (const row of doc.splitTextToSize(text, 510)) {
      space(18);
      doc
        .setTextColor("#203348")
        .setFont("helvetica", "normal")
        .setFontSize(11)
        .text(String(row), 40, y);
      y += 16;
    }
  }
  // The browser's system font fallback can render scripts beyond PDF's built-in Latin fonts.
  function userText(value: string) {
    if (/^[ -~]+$/.test(value)) {
      line(value);
      return;
    }
    const c = document.createElement("canvas");
    c.width = 1530;
    c.height = 60;
    const g = c.getContext("2d")!;
    g.font = "33px sans-serif";
    g.fillStyle = "#203348";
    let row = "";
    function flush() {
      space(21);
      g.clearRect(0, 0, c.width, c.height);
      g.fillText(row, 0, 40);
      doc.addImage(c, "PNG", 40, y - 13, 510, 20);
      y += 21;
      row = "";
    }
    for (const ch of value) {
      if (g.measureText(row + ch).width > 1520 || ch === "\n") flush();
      if (ch !== "\n") row += ch;
    }
    if (row) flush();
  }
  header();
  section("Evidence summary");
  userText(r.name);
  line(r.type + "   /   " + r.bytes.toLocaleString() + " bytes");
  line("SHA-256   " + r.sha256);
  if (r.dimensions) line(r.dimensions);
  if (r.capture) line(r.capture);
  if (r.view) line("Selected layer   " + r.view);
  if (r.rgbHistogram) {
    section("RGB histogram   /   log scale");
    space(105);
    const peak = Math.log1p(Math.max(1, ...r.rgbHistogram.flat()));
    r.rgbHistogram.forEach((row, i) => {
      doc.setDrawColor(["#d33154", "#009a76", "#2772d7"][i]);
      for (let x = 1; x < 256; x++)
        doc.line(
          40 + (x - 1) * 2,
          y + 84 - (84 * Math.log1p(row[x - 1])) / peak,
          40 + x * 2,
          y + 84 - (84 * Math.log1p(row[x])) / peak,
        );
    });
    y += 102;
  }
  if (r.firstChannel) {
    section("Audio measurements   /   first decoded channel");
    for (const [k, v] of Object.entries(r.firstChannel))
      line(
        k.replace(/[A-Z]/g, (c) => " " + c.toLowerCase()) +
          "   " +
          Number(v.toPrecision(7)),
      );
  }
  if (r.prediction) {
    const p = r.prediction;
    section("Synthetic image detector   /   " + p.model);
    line(
      "Uncalibrated score   " +
        p.score.toFixed(5) +
        "     Threshold   " +
        p.threshold +
        "     Inference   " +
        p.inferenceMs +
        " ms",
    );
    line(p.input + "   /   " + p.runtime);
    line("Revision   " + p.version);
    line("Model SHA-256   " + p.sha256);
    line(
      "False positives and false negatives are possible. Review the original context.",
    );
  }
  if (r.notes?.length) {
    section("Investigator notes");
    for (const note of r.notes) {
      space(42);
      line(note.seconds === null ? note.view : note.seconds.toFixed(3) + " s");
      userText(note.text);
      y += 5;
    }
  }
  section("Interpretation limits");
  line(r.limitations);
  line("This review is not legally certified forensic evidence.");
  doc.save("deeptrace-" + r.sha256.slice(0, 12) + ".pdf");
}
