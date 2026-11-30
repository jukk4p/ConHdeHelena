/**
 * Normalizes a screen position to [-1, 1] on both axes relative to a
 * container's center. Guards against a zero-size container (e.g. before the
 * first layout pass) instead of dividing by zero.
 */
export function normalizePointer(
  clientX: number,
  clientY: number,
  width: number,
  height: number
): { x: number; y: number } {
  const halfWidth = Math.max(width / 2, 1);
  const halfHeight = Math.max(height / 2, 1);

  return {
    x: (clientX - halfWidth) / halfWidth,
    y: (clientY - halfHeight) / halfHeight,
  };
}

/**
 * Computes how far a depth layer should drift to follow the pointer.
 * `pointerX`/`pointerY` are normalized to [-1, 1] (screen space: Y grows
 * downward). The returned offset is in Three.js world space (Y grows
 * upward), and the layer follows the cursor on BOTH axes: move the cursor
 * up and the layer moves up; move it right and the layer moves right.
 * `depthFactor` scales the result so farther layers move less than nearer
 * ones, which is what reads as depth instead of a single flat plane.
 */
export function computeParallaxOffset(
  pointerX: number,
  pointerY: number,
  maxShift: number,
  depthFactor: number
): { x: number; y: number } {
  const clampedX = Math.min(1, Math.max(-1, pointerX));
  const clampedY = Math.min(1, Math.max(-1, pointerY));

  return {
    x: (clampedX * maxShift * depthFactor) || 0,
    y: (-clampedY * maxShift * depthFactor) || 0,
  };
}
