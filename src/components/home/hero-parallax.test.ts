import { test } from "node:test";
import assert from "node:assert/strict";
import { computeParallaxOffset, normalizePointer } from "./hero-parallax.ts";

test("center pointer produces no offset", () => {
  const result = computeParallaxOffset(0, 0, 1, 1);
  assert.deepEqual(result, { x: 0, y: 0 });
});

test("cursor at top-right moves the layer up-right (follows the cursor on both axes)", () => {
  // pointerY of -1 means the cursor is at the TOP of the screen (screen Y grows downward).
  const result = computeParallaxOffset(1, -1, 1, 1);
  assert.equal(result.x, 1);
  assert.equal(result.y, 1);
});

test("cursor at bottom-left moves the layer down-left", () => {
  const result = computeParallaxOffset(-1, 1, 1, 1);
  assert.equal(result.x, -1);
  assert.equal(result.y, -1);
});

test("out-of-range pointer values are clamped before scaling", () => {
  const result = computeParallaxOffset(5, -5, 1, 1);
  assert.equal(result.x, 1);
  assert.equal(result.y, 1);
});

test("depthFactor scales the offset so farther layers move less", () => {
  const result = computeParallaxOffset(1, -1, 1, 0.5);
  assert.equal(result.x, 0.5);
  assert.equal(result.y, 0.5);
});

test("normalizePointer maps the screen center to (0, 0)", () => {
  const result = normalizePointer(400, 300, 800, 600);
  assert.deepEqual(result, { x: 0, y: 0 });
});

test("normalizePointer maps a corner to (-1, -1) / (1, 1)", () => {
  assert.deepEqual(normalizePointer(0, 0, 800, 600), { x: -1, y: -1 });
  assert.deepEqual(normalizePointer(800, 600, 800, 600), { x: 1, y: 1 });
});

test("normalizePointer guards against a zero-size container instead of producing NaN", () => {
  const result = normalizePointer(5, 5, 0, 0);
  assert.equal(Number.isNaN(result.x), false);
  assert.equal(Number.isNaN(result.y), false);
});
