// VESPER & SABLE - HUD icons (shield and wax coin)
import { PALETTE } from '../config.js';
import { TAU, rgba } from './primitives.js';

export function drawShield(ctx, cx, cy, size = 28, color = PALETTE.gold) {
  const s = size / 28;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(12, -9);
  ctx.lineTo(12, 2);
  ctx.quadraticCurveTo(11, 10, 0, 15);
  ctx.quadraticCurveTo(-11, 10, -12, 2);
  ctx.lineTo(-12, -9);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.45);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, 9);
  ctx.moveTo(-6, -2);
  ctx.lineTo(6, -2);
  ctx.strokeStyle = rgba(PALETTE.ink, 0.4);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

export function drawWaxCoin(ctx, cx, cy, r = 14, filled = true) {
  ctx.save();
  ctx.translate(cx, cy);
  if (filled) {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, PALETTE.goldLight);
    g.addColorStop(0.55, PALETTE.gold);
    g.addColorStop(1, PALETTE.goldDark);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, TAU);
    ctx.strokeStyle = rgba(PALETTE.ink, 0.28);
    ctx.lineWidth = 1.3;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = 'rgba(10,16,36,0.35)';
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, TAU);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.25);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}
