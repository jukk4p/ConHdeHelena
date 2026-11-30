import { test } from "node:test";
import assert from "node:assert/strict";
import { computeParallaxTarget } from "./hero-parallax.ts";

test("center pointer produces no tilt", () => {
  const result = computeParallaxTarget(0, 0, 0.2);
  assert.deepEqual(result, { rotationX: 0, rotationY: 0 });
});

test("corner pointer produces max tilt in the expected direction", () => {
  const result = computeParallaxTarget(1, 1, 0.2);
  assert.equal(result.rotationY, 0.2);
  assert.equal(result.rotationX, -0.2);
});

test("out-of-range pointer values are clamped to max tilt", () => {
  const result = computeParallaxTarget(5, -5, 0.2);
  assert.equal(result.rotationY, 0.2);
  assert.equal(result.rotationX, 0.2);
});
