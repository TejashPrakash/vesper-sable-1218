// VESPER & SABLE - night and table background drawing
import { PALETTE } from '../config.js';
import { TAU, rgba, roundRectPath, drawGlow } from './primitives.js';
import { createRandom } from '../random.js';

const SKYLINE = (() => {
  const rnd = createRandom(17);
  const rows = [];
  for (let layer = 0; layer < 2; layer++) {
    const buildings = [];
    let x = -20;
    while (x < 1300) {
      const w = 28 + rnd() * 62;
      const h = (layer === 0 ? 55 : 85) + rnd() * (layer === 0 ? 55 : 70);
      const roof = rnd() < 0.3 ? 'spire' : rnd() < 0.5 ? 'flat' : 'peak';
      const windows = [];
      if (rnd() < 0.7) {
        const cols = Math.max(2, Math.floor(w / 16));
        const rowsN = Math.max(1, Math.floor(h / 18));
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rowsN; r++) {
            if (rnd() < 0.28) windows.push([8 + c * 15, 12 + r * 17]);
          }
        }
      }
      buildings.push({ x, w, h, roof, windows });
      x += w + 3 + rnd() * 10;
    }
    rows.push(buildings);
  }
  return rows;
})();

export function drawNightBackground(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, PALETTE.midnight);
  sky.addColorStop(0.55, '#111a38');
  sky.addColorStop(1, PALETTE.midnightLight);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);

  // faint stars / paper dust in the sky
  const rnd = createRandom(5);
  ctx.fillStyle = 'rgba(246,238,219,0.35)';
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 1280;
    const y = rnd() * 520;
    const r = 0.5 + rnd() * 1.1;
    ctx.globalAlpha = 0.15 + rnd() * 0.35;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // large warm lamp glow upper right
  drawGlow(ctx, 1040, 120, 520, PALETTE.lamp, 0.3);
  drawGlow(ctx, 1040, 120, 220, PALETTE.lamp, 0.26);

  // faint city skyline silhouette at the bottom
  SKYLINE.forEach((layer, li) => {
    const baseY = 800;
    ctx.fillStyle = li === 0 ? 'rgba(7,11,24,0.72)' : 'rgba(5,8,20,0.9)';
    for (const b of layer) {
      const top = baseY - b.h;
      ctx.beginPath();
      ctx.rect(b.x, top, b.w, b.h);
      if (b.roof === 'peak') {
        ctx.moveTo(b.x, top);
        ctx.lineTo(b.x + b.w / 2, top - 16 - li * 4);
        ctx.lineTo(b.x + b.w, top);
      } else if (b.roof === 'spire') {
        ctx.moveTo(b.x + b.w * 0.3, top);
        ctx.lineTo(b.x + b.w * 0.35, top - 20);
        ctx.lineTo(b.x + b.w * 0.65, top - 20);
        ctx.lineTo(b.x + b.w * 0.7, top);
        ctx.moveTo(b.x + b.w / 2, top - 20);
        ctx.lineTo(b.x + b.w / 2, top - 42);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(255,179,71,0.5)';
      for (const [wx, wy] of b.windows) {
        ctx.fillRect(b.x + wx, top + wy, 3, 4.5);
      }
      ctx.fillStyle = li === 0 ? 'rgba(7,11,24,0.72)' : 'rgba(5,8,20,0.9)';
    }
  });

  // vignette
  const v = ctx.createRadialGradient(640, 360, 220, 640, 400, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 800);
}

export function drawTableBackground(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, PALETTE.midnight);
  sky.addColorStop(0.5, '#111a38');
  sky.addColorStop(1, PALETTE.midnightLight);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);

  drawGlow(ctx, 1080, 90, 520, PALETTE.lamp, 0.22);

  // subtle desk grain
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 1;
  const rnd = createRandom(23);
  for (let i = 0; i < 26; i++) {
    const y = rnd() * 800;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + rnd() * 12 - 6, 900, y + rnd() * 12 - 6, 1280, y);
    ctx.stroke();
  }
  ctx.restore();

  // subtle darker table inset frame with thin brass border and corner ornaments
  roundRectPath(ctx, 14, 10, 1252, 780, 18);
  ctx.fillStyle = 'rgba(5,10,24,0.28)';
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.32);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  roundRectPath(ctx, 20, 16, 1240, 768, 14);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.14);
  ctx.lineWidth = 1;
  ctx.stroke();

  const corners = [[14, 10, 1, 1], [1266, 10, -1, 1], [14, 790, 1, -1], [1266, 790, -1, -1]];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dx, dy);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8, 34);
    ctx.lineTo(8, 14);
    ctx.quadraticCurveTo(8, 8, 14, 8);
    ctx.lineTo(38, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, 18, 4, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // soft vignette
  const v = ctx.createRadialGradient(640, 400, 280, 640, 400, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 800);
}
