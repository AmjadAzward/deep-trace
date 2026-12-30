export const layers = [
  "JPEG difference ×12",
  "Edge strength",
  "Red",
  "Green",
  "Blue",
  "Luminance",
] as const;
export type Layer = (typeof layers)[number];
export function pixels(source: Uint8ClampedArray, width: number, mode: Layer) {
  const gray = new Uint8ClampedArray(source.length / 4);
  const histogram = Array.from({ length: 3 }, () => Array<number>(256).fill(0));
  const output = new Uint8ClampedArray(source.length);
  for (let i = 0; i < source.length; i += 4) {
    for (let c = 0; c < 3; c++) histogram[c][source[i + c]]++;
    gray[i / 4] =
      source[i] * 0.2126 + source[i + 1] * 0.7152 + source[i + 2] * 0.0722;
  }
  const channel = layers.indexOf(mode) - 2;
  for (let i = 0; i < gray.length; i++) {
    let v = gray[i];
    if (channel >= 0 && channel <= 2) v = source[i * 4 + channel];
    if (mode === "Edge strength") {
      const dx = i % width === 0 ? 0 : v - gray[i - 1];
      const dy = i < width ? 0 : v - gray[i - width];
      v = Math.hypot(dx, dy);
    }
    output.fill(v, 4 * i, 4 * i + 3);
    output[i * 4 + 3] = 255;
  }
  return { output, histogram };
}
export function signal(data: Float32Array) {
  let peak = 0,
    power = 0,
    nearFullScale = 0,
    crossings = 0;
  for (let i = 0; i < data.length; i++) {
    const x = data[i];
    peak = Math.max(peak, Math.abs(x));
    power += x * x;
    if (Math.abs(x) >= 0.999) nearFullScale++;
    if (i > 0 && data[i - 1] < 0 !== x < 0) crossings++;
  }
  return {
    peak,
    rms: Math.sqrt(power / Math.max(1, data.length)),
    nearFullScale,
    crossings,
  };
}
