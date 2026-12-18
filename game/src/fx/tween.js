// VESPER & SABLE - easing curves and interpolation
export const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOutQuad = (t) => {
  const k = clamp01(t);
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
};
export const easeOutBack = (t) => {
  const k = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

export function tween(from, to, progress, ease = easeOutCubic) {
  return from + (to - from) * ease(progress);
}
