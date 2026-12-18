// VESPER & SABLE - Canvas 2D vector art primitives (no emoji, no images)
import { PALETTE, SUITS, FONT_FAMILY, FONT_UI } from './config.js';
import { createRandom } from './random.js';

const TAU = Math.PI * 2;

export function rgba(hex, alpha = 1) {
  if (typeof hex !== 'string' || hex[0] !== '#') return hex;
  const h = hex.length === 4
    ? hex.slice(1).split('').map((c) => c + c).join('')
    : hex.slice(1);
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 1) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function drawGlow(ctx, cx, cy, radius, color, alpha = 1) {
  if (radius <= 0 || alpha <= 0) return;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.45, rgba(color, alpha * 0.4));
  g.addColorStop(1, rgba(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
}

// ---- Suit emblems: shape AND colour, always vector paths ----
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

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let i = 0;
  while (i < words.length && lines.length < maxLines) {
    let cur = words[i++];
    while (i < words.length) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxWidth) { cur = test; i++; } else break;
    }
    lines.push(cur);
  }
  if (i < words.length && lines.length) {
    let last = lines[lines.length - 1];
    while (last && ctx.measureText(last + '\u2026').width > maxWidth) last = last.slice(0, -1);
    lines[lines.length - 1] = (last || '') + '\u2026';
  }
  return lines;
}

// ---- Card face: 150x210 design coordinates, scaled to any line size ----
export function drawCardFace(ctx, card, x, y, width = 150, height = 210, opts = {}) {
  if (!card) return;
  const suit = SUITS[card.suit] || SUITS.WAX;
  const color = suit.color;
  const sx = width / 150;
  const sy = height / 210;

  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  if (opts.rotation) ctx.rotate(opts.rotation);
  ctx.translate(-width / 2, -height / 2);
  ctx.scale(sx, sy);

  // soft drop shadow / gold hover glow
  roundRectPath(ctx, 0, 0, 150, 210, 14);
  ctx.shadowColor = opts.glow ? rgba(PALETTE.gold, 0.9) : 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = opts.glow ? 26 : 14;
  ctx.shadowOffsetY = opts.glow ? 0 : 7;
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // subtle paper lines clipped inside the card
  ctx.save();
  roundRectPath(ctx, 1.5, 1.5, 147, 207, 12.5);
  ctx.clip();
  ctx.strokeStyle = 'rgba(27,27,43,0.055)';
  ctx.lineWidth = 1;
  for (let ly = 18; ly < 210; ly += 15) {
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.lineTo(150, ly);
    ctx.stroke();
  }
  const wash = ctx.createLinearGradient(0, 0, 150, 210);
  wash.addColorStop(0, 'rgba(255,255,255,0.10)');
  wash.addColorStop(0.5, 'rgba(255,255,255,0)');
  wash.addColorStop(1, 'rgba(227,179,65,0.08)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 150, 210);
  ctx.restore();

  // 3px suit-colour border
  roundRectPath(ctx, 1.5, 1.5, 147, 207, 12.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRectPath(ctx, 6, 6, 138, 198, 10);
  ctx.strokeStyle = rgba(color, 0.2);
  ctx.lineWidth = 1;
  ctx.stroke();

  // top-left cost: 34px circle, cream bold 26px number
  ctx.beginPath();
  ctx.arc(24, 24, 17, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(24, 24, 14.5, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.cream, 0.28);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 26px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost ?? 0), 24, 25.5);

  // top-right small suit shape (24px)
  drawSuitEmblem(ctx, card.suit, 124, 24, 24, color);

  // upper-middle emblem 44px + ink postmark stamp motif
  drawSuitEmblem(ctx, card.suit, 66, 88, 44, color);
  drawPostmark(ctx, 106, 75, 22, PALETTE.ink, 0.32);

  // card name bold Georgia 15px, max 2 lines, centred around y=132
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 15px ${FONT_FAMILY}`;
  const nameLines = wrapLines(ctx, card.name || '', 124, 2);
  const nameTop = nameLines.length === 2 ? 124 : 132;
  nameLines.forEach((line, i) => ctx.fillText(line, 75, nameTop + i * 14));

  // rule text 11px sans, centred, max 2 lines
  ctx.fillStyle = PALETTE.rule;
  ctx.font = `11px ${FONT_UI}`;
  const ruleLines = wrapLines(ctx, card.rule || '', 110, 2);
  const ruleTop = ruleLines.length === 2 ? 152 : 158;
  ruleLines.forEach((line, i) => ctx.fillText(line, 73, ruleTop + i * 11.5));

  // bottom-right power: huge 38px bold number + tiny tick
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = rgba(color, 0.72);
  ctx.font = `bold 8px ${FONT_UI}`;
  ctx.fillText('PWR', 142, 172);
  ctx.fillStyle = color;
  ctx.font = `bold ${38}px ${FONT_UI}`;
  ctx.fillText(String(card.power ?? 0), 142, 204);

  // held marker
  if (card.held) {
    drawRoundRect(ctx, 57, 15, 36, 15, 7, rgba(PALETTE.ink, 0.88));
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 8px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HELD', 75, 23);
  }

  ctx.restore();
}

// ---- Moth: two pairs of wings, eye-spots, feathered antennae, body ----
export function drawMoth(ctx, cx, cy, scale = 1, opts = {}) {
  const wing = opts.wing || PALETTE.cream;
  const wingLower = opts.wingLower || wing;
  const body = opts.body || wing;
  const eye = opts.eye || PALETTE.crimson;
  const line = opts.line || 'rgba(60,40,15,0.35)';
  const antenna = opts.antenna || wing;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(sign, 1);
    // upper wing
    ctx.beginPath();
    ctx.moveTo(3, -16);
    ctx.bezierCurveTo(18, -52, 44, -58, 58, -44);
    ctx.bezierCurveTo(56, -24, 40, -8, 12, -5);
    ctx.closePath();
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    // upper wing inner eye-spot
    ctx.beginPath();
    ctx.arc(35, -29, 8.5, 0, TAU);
    ctx.fillStyle = eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(35, -29, 4, 0, TAU);
    ctx.fillStyle = opts.eyeInner || PALETTE.cream;
    ctx.fill();
    // veins
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.quadraticCurveTo(28, -38, 52, -44);
    ctx.moveTo(12, -8);
    ctx.quadraticCurveTo(30, -20, 46, -24);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.stroke();
    // lower wing
    ctx.beginPath();
    ctx.moveTo(3, -4);
    ctx.bezierCurveTo(20, 2, 40, 9, 42, 25);
    ctx.bezierCurveTo(38, 38, 20, 38, 6, 20);
    ctx.closePath();
    ctx.fillStyle = wingLower;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(23, 18, 5.5, 0, TAU);
    ctx.fillStyle = eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(23, 18, 2.4, 0, TAU);
    ctx.fillStyle = opts.eyeInner || PALETTE.cream;
    ctx.fill();
    // feathered antenna
    ctx.beginPath();
    ctx.moveTo(3, -30);
    ctx.quadraticCurveTo(14, -50, 31, -53);
    ctx.strokeStyle = antenna;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let k = 1; k <= 4; k++) {
      const t = k / 5;
      const bx = 3 + (31 - 3) * t;
      const by = -30 + (-53 + 30) * t - Math.sin(t * Math.PI) * 4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 4, by - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // body
  ctx.beginPath();
  ctx.ellipse(0, 8, 7, 20, 0, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -14, 8, 13, 0, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -28, 6, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.35);
  ctx.lineWidth = 1;
  for (let y = 2; y <= 22; y += 6) {
    ctx.beginPath();
    ctx.moveTo(-4, y);
    ctx.lineTo(4, y);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- Card back: violet with inner gold border and cream moth ----
export function drawCardBack(ctx, x, y, width = 84, height = 118, opts = {}) {
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  if (opts.rotation) ctx.rotate(opts.rotation);
  ctx.translate(-width / 2, -height / 2);
  ctx.scale(width / 84, height / 118);

  roundRectPath(ctx, 0, 0, 84, 118, 8);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(0, 0, 84, 118);
  g.addColorStop(0, '#5a3a92');
  g.addColorStop(0.55, PALETTE.violetDeep);
  g.addColorStop(1, '#38215e');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  roundRectPath(ctx, 1, 1, 82, 116, 7);
  ctx.clip();
  ctx.strokeStyle = 'rgba(246,238,219,0.065)';
  ctx.lineWidth = 1;
  for (let d = -118; d < 120; d += 12) {
    ctx.beginPath();
    ctx.moveTo(d, 0);
    ctx.lineTo(d + 118, 118);
    ctx.stroke();
  }
  ctx.restore();

  drawRoundRect(ctx, 5, 5, 74, 108, 5, null, PALETTE.gold, 1.5);
  drawRoundRect(ctx, 8, 8, 68, 102, 4, null, rgba(PALETTE.gold, 0.35), 1);
  drawMoth(ctx, 42, 55, 0.31, {
    wing: PALETTE.cream,
    wingLower: PALETTE.lampSoft,
    body: PALETTE.cream,
    eye: '#4b2f7a',
    eyeInner: PALETTE.cream,
    line: 'rgba(40,25,70,0.45)',
    antenna: PALETTE.cream
  });
  ctx.restore();
}

function drawRingText(ctx, text, cx, cy, radius, font, color, startAngle) {
  const chars = [...text];
  if (!chars.length) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = TAU / chars.length;
  const a0 = startAngle - (step * (chars.length - 1)) / 2;
  for (let i = 0; i < chars.length; i++) {
    const a = a0 + i * step;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(chars[i], 0, -radius);
    ctx.restore();
  }
  ctx.restore();
}

// ---- Guild crest: moth perched on wax-sealed envelope inside a ring ----
export function drawGuildCrest(ctx, cx, cy, radius = 110) {
  const s = radius / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, TAU);
  ctx.fillStyle = 'rgba(9,15,34,0.88)';
  ctx.fill();
  const field = ctx.createRadialGradient(0, -12, 8, 0, 0, 82);
  field.addColorStop(0, '#22325f');
  field.addColorStop(0.65, '#111b3a');
  field.addColorStop(1, '#090f24');
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, TAU);
  ctx.fillStyle = field;
  ctx.fill();

  // inner field artwork clipped to the ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, TAU);
  ctx.clip();

  // envelope
  roundRectPath(ctx, -48, 4, 96, 58, 5);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  const env = ctx.createLinearGradient(0, 4, 0, 62);
  env.addColorStop(0, '#fbf3e0');
  env.addColorStop(0.55, '#ecd7a8');
  env.addColorStop(1, '#d2ab62');
  ctx.fillStyle = env;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(90,62,20,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-48, 4);
  ctx.lineTo(0, 35);
  ctx.lineTo(48, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-48, 62);
  ctx.lineTo(-17, 40);
  ctx.moveTo(48, 62);
  ctx.lineTo(17, 40);
  ctx.strokeStyle = 'rgba(90,62,20,0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // crimson wax seal
  ctx.beginPath();
  ctx.arc(0, 37, 13, 0, TAU);
  ctx.fillStyle = PALETTE.crimson;
  ctx.fill();
  ctx.strokeStyle = rgba('#6d1711', 0.9);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 37, 9, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.cream, 0.45);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 37, 3, 0, TAU);
  ctx.fillStyle = rgba(PALETTE.cream, 0.7);
  ctx.fill();

  // moth perched on top
  drawMoth(ctx, 0, -22, 0.9, {
    wing: PALETTE.cream,
    wingLower: PALETTE.gold,
    body: PALETTE.goldLight,
    eye: PALETTE.crimson,
    eyeInner: PALETTE.cream,
    line: 'rgba(80,55,20,0.4)',
    antenna: PALETTE.cream
  });
  ctx.restore();

  // rings
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, TAU);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 94.5, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();

  drawRingText(ctx, 'VESPER & SABLE \u00b7 NIGHT POST', 0, 0, 88.5, `bold 7.5px ${FONT_FAMILY}`, PALETTE.gold, -Math.PI / 2);
  ctx.restore();
}

// ---- Backgrounds ----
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

// ---- Icons and effects ----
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
