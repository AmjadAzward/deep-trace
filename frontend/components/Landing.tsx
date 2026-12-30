"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  AudioLines,
  Film,
  Scan,
  ShieldCheck,
  Boxes,
  Focus,
} from "lucide-react";
export default function Landing({
  browserOnly = false,
}: {
  browserOnly?: boolean;
}) {
  const [boundary, set] = useState(57);
  return (
    <div className="landing">
      <header>
        <a href="/" className="brand">
          <img src="/mark.svg" alt="" />
          DeepTrace
        </a>
        <a href="/docs">Documentation</a>
        {!browserOnly && (
          <a href="https://github.com/AmjadAzward/deep-trace">
            GitHub <ArrowUpRight />
          </a>
        )}
        <a className="button" href="/dashboard">
          {browserOnly ? "Open browser lab" : "Open workspace"} <ArrowRight />
        </a>
      </header>
      <main>
        <section className="hero">
          <div>
            <small>OPEN SOURCE &nbsp; / &nbsp; MEDIA FORENSICS</small>
            <h1>
              Investigate the digital.
              <br />
              <span>Understand the authentic.</span>
            </h1>
            <p>
              {browserOnly
                ? "Inspect image compression, capture video frames and explore audio waveforms. Your files stay in your browser."
                : "Inspect images, video and speech with local detectors. Trace each observation back to the original file and export your findings."}
            </p>
            <div className="row">
              <a className="primary button" href="/investigations">
                {browserOnly ? "Inspect media" : "Start an investigation"}{" "}
                <ArrowRight />
              </a>
              <a href="/docs">Read the guide</a>
            </div>
          </div>
          <div className="card specimen">
            <div className="spread">
              <small>01 &nbsp; / &nbsp; SAMPLE STUDY</small>
              <code>880 × 560</code>
            </div>
            <div className="wipe">
              <img src="/residual.png" alt="Noise residual" />
              <img
                style={{ clipPath: "inset(0 " + (100 - boundary) + "% 0 0)" }}
                src="/range.png"
                alt="Illustrated landscape"
              />
              <i style={{ left: boundary + "%" }} />
              <input
                type="range"
                aria-label="Compare original and noise residual"
                value={boundary}
                onChange={(e) => set(+e.target.value)}
              />
            </div>
            <div className="spread">
              <code>Original</code>
              <code>Drag to inspect</code>
              <code>Residual</code>
            </div>
          </div>
        </section>
        <div className="grid3">
          {[
            [
              Scan,
              "Image lab",
              "Inspect color channels, compression, regional noise and face crops.",
              "image",
            ],
            [
              Film,
              "Video lab",
              "Step through sampled frames, scene changes and motion.",
              "video",
            ],
            [
              AudioLines,
              "Audio lab",
              "Review speech windows, waveforms and frequency maps.",
              "audio",
            ],
          ].map(([I, t, p, id]: any) => (
            <a key={id} className="card" href={"/analyze/" + id}>
              <I />
              <h3>
                {t} <ArrowUpRight />
              </h3>
              <p>
                {browserOnly
                  ? (
                      {
                        image: "Compare a JPEG residual with your original.",
                        video: "Seek to a moment and save a frame.",
                        audio: "Listen and inspect the waveform.",
                      } as Record<string, string>
                    )[id]
                  : p}
              </p>
            </a>
          ))}
        </div>
        <div className="row foot">
          <ShieldCheck />{" "}
          {browserOnly
            ? "Browser processing · Self-hosted edition shown below"
            : "Local processing & C2PA"}{" "}
          <Focus /> Occlusion explanations <Boxes /> Next.js · FastAPI · ONNX
          Runtime
        </div>
        <a href="/dashboard">
          <img
            className="capture"
            src="/preview.png"
            alt="DeepTrace workspace screenshot"
          />
        </a>
      </main>
    </div>
  );
}
