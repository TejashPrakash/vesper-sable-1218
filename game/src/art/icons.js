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

export function drawBoonGlyph(ctx, glyphId, cx, cy, size = 36) {
  const s = size / 36;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (glyphId === 'iron_seal') {
    // octagonal iron bezel with crimson wax center and gold star
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8;
      const r = 15.5;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#5c6982';
    ctx.fill();
    ctx.strokeStyle = '#cfd8ea';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 10.2, 0, TAU);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // small 4-point gold star inside
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? 6 : 2.3;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = PALETTE.goldLight;
    ctx.fill();
  } else if (glyphId === 'bright_lamp') {
    // lantern ring & handle
    ctx.beginPath();
    ctx.arc(0, -13, 3.6, Math.PI, 0);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // top cap
    ctx.beginPath();
    ctx.moveTo(-7, -9);
    ctx.lineTo(7, -9);
    ctx.lineTo(4.5, -12.5);
    ctx.lineTo(-4.5, -12.5);
    ctx.closePath();
    ctx.fillStyle = PALETTE.goldDark;
    ctx.fill();
    // glowing glass body
    ctx.beginPath();
    ctx.moveTo(-8.5, -8.5);
    ctx.lineTo(8.5, -8.5);
    ctx.lineTo(6.5, 9);
    ctx.lineTo(-6.5, 9);
    ctx.closePath();
    ctx.fillStyle = PALETTE.lamp;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // flame inside
    ctx.beginPath();
    ctx.moveTo(0, -5.5);
    ctx.quadraticCurveTo(4.2, 0.5, 0, 5.5);
    ctx.quadraticCurveTo(-4.2, 0.5, 0, -5.5);
    ctx.closePath();
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();
    // base
    ctx.fillStyle = PALETTE.goldDark;
    ctx.fillRect(-8, 9, 16, 4);
    // light rays
    ctx.strokeStyle = rgba(PALETTE.lampSoft, 0.85);
    ctx.lineWidth = 1.5;
    for (const [x1, y1, x2, y2] of [[-12, -2, -16, -3], [12, -2, 16, -3], [-11, 4, -15, 6], [11, 4, 15, 6]]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  } else {
    // deep_satchel: courier bag with peeking cream cards and brass clasp
    // peeking cards
    ctx.save();
    ctx.translate(-3, -6);
    ctx.rotate(-0.14);
    ctx.fillStyle = PALETTE.cream;
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 1.1;
    ctx.fillRect(-6, -8, 11, 13);
    ctx.strokeRect(-6, -8, 11, 13);
    ctx.restore();
    ctx.save();
    ctx.translate(4, -7);
    ctx.rotate(0.14);
    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 1.1;
    ctx.fillRect(-5, -8, 11, 13);
    ctx.strokeRect(-5, -8, 11, 13);
    ctx.restore();
    // bag body
    ctx.beginPath();
    ctx.moveTo(-13, -3);
    ctx.lineTo(13, -3);
    ctx.lineTo(14, 11);
    ctx.quadraticCurveTo(14, 14, 11, 14);
    ctx.lineTo(-11, 14);
    ctx.quadraticCurveTo(-14, 14, -14, 11);
    ctx.closePath();
    ctx.fillStyle = '#7e4829';
    ctx.fill();
    ctx.strokeStyle = '#c88a55';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // flap
    ctx.beginPath();
    ctx.moveTo(-13.5, -3);
    ctx.lineTo(13.5, -3);
    ctx.lineTo(11.5, 5.5);
    ctx.lineTo(-11.5, 5.5);
    ctx.closePath();
    ctx.fillStyle = '#9c5c36';
    ctx.fill();
    ctx.strokeStyle = '#d79b65';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // gold clasp
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(-2.8, 3, 5.6, 5.2);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 0.9;
    ctx.strokeRect(-2.8, 3, 5.6, 5.2);
  }

  ctx.restore();
}
