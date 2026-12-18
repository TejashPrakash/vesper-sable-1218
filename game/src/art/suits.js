// VESPER & SABLE - suit emblems (shape + colour vector paths) and postmark
import { PALETTE, SUITS } from '../config.js';
import { TAU, rgba, drawRoundRect } from './primitives.js';

export function drawSuitEmblem(ctx, suit, cx, cy, size = 44, color) {
  const info = SUITS[suit] || SUITS.WAX;
  const c = color || info.color;
  const s = size / 44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (suit === 'WAX') {
    // scalloped round wax seal with a ring
    ctx.beginPath();
    const pts = 72;
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * TAU - Math.PI / 2;
      const r = 18 + Math.cos(a * 12) * 2.6;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, TAU);
    ctx.strokeStyle = rgba(PALETTE.cream, 0.85);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, TAU);
    ctx.fillStyle = rgba(PALETTE.cream, 0.85);
    ctx.fill();
  } else if (suit === 'INK') {
    // diamond ink drop with nib tip
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.bezierCurveTo(10, -9, 19, 1, 19, 9);
    ctx.bezierCurveTo(19, 18, 10, 22, 0, 26);
    ctx.bezierCurveTo(-10, 22, -19, 18, -19, 9);
    ctx.bezierCurveTo(-19, 1, -10, -9, 0, -22);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 21);
    ctx.strokeStyle = rgba(PALETTE.cream, 0.9);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 5, 3.2, 0, TAU);
    ctx.fillStyle = rgba(PALETTE.cream, 0.9);
    ctx.fill();
  } else if (suit === 'KEY') {
    // key silhouette: bow ring, shaft, teeth
    ctx.beginPath();
    ctx.arc(0, -10, 11.5, 0, TAU);
    ctx.arc(0, -10, 5.5, 0, TAU, true);
    ctx.fillStyle = c;
    ctx.fill('evenodd');
    drawRoundRect(ctx, -3, -1, 6, 24, 2.8, c);
    drawRoundRect(ctx, 2, 8, 11, 5, 1.6, c);
    drawRoundRect(ctx, 2, 15, 8, 5, 1.6, c);
  } else {
    // THORN: pointed leaf with a spine
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.bezierCurveTo(14, -12, 17, 7, 0, 23);
    ctx.bezierCurveTo(-17, 7, -14, -12, 0, -23);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(0, 20);
    ctx.moveTo(0, -3);
    ctx.lineTo(-8, 6);
    ctx.moveTo(0, 4);
    ctx.lineTo(8, 13);
    ctx.strokeStyle = rgba(PALETTE.cream, 0.85);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

// Postmark: ring with two arcs
export function drawPostmark(ctx, cx, cy, size = 24, color = PALETTE.ink, alpha = 0.35) {
  const r = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r - 2.2, -0.5, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r - 2.2, Math.PI - 0.5, Math.PI + 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, -2.2);
  ctx.lineTo(-r * 0.55, 2.2);
  ctx.moveTo(r * 0.55, -2.2);
  ctx.lineTo(r * 0.55, 2.2);
  ctx.stroke();
  ctx.restore();
}
