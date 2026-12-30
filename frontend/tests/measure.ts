import test from "node:test";
import assert from "node:assert/strict";
import { pixels, signal } from "../lib/measure.ts";
test("Channel and histogram values come from original bytes", () => {
  const a = new Uint8ClampedArray([255, 0, 0, 255, 20, 0, 60, 255]);
  const { output, histogram } = pixels(a, 2, "Blue");
  assert.equal(output[4], 60);
  assert.equal(histogram[1][0], 2);
  assert.equal(histogram[0][255], 1);
});
test("Edge strength uses adjacent samples without wrapping rows", () => {
  const a = Uint8ClampedArray.from(
    [0, 255, 0, 255].flatMap((v) => [v, v, v, 255]),
  );
  const { output } = pixels(a, 2, "Edge strength");
  assert.equal(output[8], 0);
  assert.equal(output[4], 255);
});
test("Signal measurements handle silence and alternating polarity", () => {
  assert.equal(signal(new Float32Array(8)).rms, 0);
  assert.deepEqual(signal(Float32Array.of(-1, 1, -1)), {
    peak: 1,
    rms: 1,
    nearFullScale: 3,
    crossings: 2,
  });
});
