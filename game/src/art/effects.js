// VESPER & SABLE - eclipse and radial ray effects
import { PALETTE } from '../config.js';
import { TAU, rgba, drawGlow } from './primitives.js';
import { createRandom } from '../random.js';

export function drawEclipse(ctx, cx, cy, radius = 90) {
  drawGlow(ctx, cx, cy, radius * 3.2, PALETTE.crimson, 0.34);
  ctx.save();
  ctx.translate(cx, cy);
  // dark moon disc
  const disc = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.1, 0, 0, radius);
  disc.addColorStop(0, '#1a0e18');
  disc.addColorStop(0.7, '#0b0812');
  disc.addColorStop(1, '#05040a');
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fillStyle = disc;
  ctx.fill();
  // crimson corona ring
  ctx.beginPath();
  ctx.arc(0, 0, radius + 6, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.crimson, 0.95);
  ctx.lineWidth = 10;
  ctx.shadowColor = rgba(PALETTE.crimson, 0.9);
  ctx.shadowBlur = 28;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 16, 0, TAU);
  ctx.strokeStyle = rgba('#ff7a5c', 0.35);
  ctx.lineWidth = 2;
  ctx.stroke();
  // faint flares around the rim
  const rnd = createRandom(31);
  for (let i = 0; i < 18; i++) {
    const a = rnd() * TAU;
    const r1 = radius + 20 + rnd() * 8;
    const r2 = r1 + 6 + rnd() * 16;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.strokeStyle = rgba('#ff8a66', 0.3 + rnd() * 0.3);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRadialRays(ctx, cx, cy, count, radius, rotation = 0, color = PALETTE.gold, alpha = 0.13) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  const step = TAU / count;
  for (let i = 0; i < count; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.5;
    const g = ctx.createLinearGradient(0, 0, Math.cos(a0) * radius, Math.sin(a0) * radius);
    g.addColorStop(0, rgba(color, alpha));
    g.addColorStop(0.55, rgba(color, alpha * 0.55));
    g.addColorStop(1, rgba(color, 0));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
    ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.restore();
}
