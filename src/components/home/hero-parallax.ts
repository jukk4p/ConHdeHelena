export function computeParallaxTarget(
  pointerX: number,
  pointerY: number,
  maxTiltRad: number
): { rotationX: number; rotationY: number } {
  const clampedX = Math.min(1, Math.max(-1, pointerX));
  const clampedY = Math.min(1, Math.max(-1, pointerY));

  return {
    rotationX: (-clampedY * maxTiltRad) || 0,
    rotationY: (clampedX * maxTiltRad) || 0,
  };
}
