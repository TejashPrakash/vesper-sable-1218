// VESPER & SABLE - tween, easing, particles (dust, confetti, popups) and shake
import { PALETTE, SUITS } from './config.js';
import { createRandom } from './random.js';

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

// ---- Dust motes ----
export function createDust(count = 46, seed = 1) {
  const rnd = createRandom(seed);
  const dust = [];
  for (let i = 0; i < count; i++) {
    dust.push({
      x: rnd() * 1280,
      y: rnd() * 800,
      r: 0.8 + rnd() * 2.2,
      alpha: 0.12 + rnd() * 0.38,
      speed: 4 + rnd() * 12,
      amp: 8 + rnd() * 26,
      freq: 0.2 + rnd() * 0.5,
      phase: rnd() * Math.PI * 2
    });
  }
  return dust;
}

export function drawDust(ctx, dust, time) {
  ctx.save();
  for (const p of dust) {
    const y = ((p.y - p.speed * time) % 800 + 800) % 800;
    const x = p.x + Math.sin(time * p.freq + p.phase) * p.amp;
    ctx.globalAlpha = p.alpha * (0.75 + 0.25 * Math.sin(time * 1.3 + p.phase));
    ctx.fillStyle = PALETTE.lampSoft;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- Confetti: 60 wax seal dots in suit colours, frozen mid-fall ----
const CONFETTI_COLORS = [SUITS.WAX.color, SUITS.INK.color, SUITS.KEY.color, SUITS.THORN.color];

export function createConfetti(seed = 1, count = 60) {
  const rnd = createRandom(seed * 977 + 13);
  const dots = [];
  for (let i = 0; i < count; i++) {
    dots.push({
      x: 40 + rnd() * 1200,
      y: 30 + rnd() * 740,
      r: 3.5 + rnd() * 5.5,
      color: CONFETTI_COLORS[Math.floor(rnd() * CONFETTI_COLORS.length)],
      wobble: rnd() * Math.PI * 2,
      alpha: 0.6 + rnd() * 0.35
    });
  }
  return dots;
}

export function drawConfetti(ctx, dots, time = 0) {
  ctx.save();
  for (const d of dots) {
    const x = d.x + Math.sin(d.wobble + time * 0.4) * 4;
    const y = d.y + Math.cos(d.wobble * 1.7) * 3;
    ctx.globalAlpha = d.alpha;
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.fillStyle = d.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,238,219,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, d.r * 0.45, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246,238,219,0.22)';
    ctx.stroke();
  }
  ctx.restore();
}

// ---- Damage popups ----
export function spawnPopup(list, x, y, text, color = PALETTE.crimson) {
  list.push({ x, y, text: String(text), color, start: performance.now(), duration: 900 });
}

export function updatePopups(list, now) {
  for (let i = list.length - 1; i >= 0; i--) {
    if (now - list[i].start > list[i].duration) list.splice(i, 1);
  }
}

export function drawPopups(ctx, list, now) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of list) {
    const k = clamp01((now - p.start) / p.duration);
    const y = p.y - easeOutCubic(k) * 38;
    ctx.globalAlpha = 1 - k * k;
    ctx.font = 'bold 34px Georgia, "Times New Roman", serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10,12,28,0.75)';
    ctx.strokeText(p.text, p.x, y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, y);
  }
  ctx.restore();
}

// ---- Shake ----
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
