// VESPER & SABLE - impact screen shake offset
export function shakeOffset(now, start, durationMs = 400, amplitude = 7) {
  if (!start) return { x: 0, y: 0 };
  const k = (now - start) / durationMs;
  if (k < 0 || k >= 1) return { x: 0, y: 0 };
  const decay = 1 - k;
  return {
    x: Math.sin(k * Math.PI * 9) * amplitude * decay,
    y: Math.cos(k * Math.PI * 7) * amplitude * 0.5 * decay
  };
}
