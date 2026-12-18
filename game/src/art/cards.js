// VESPER & SABLE - card face and card back drawing
import { PALETTE, SUITS, FONT_FAMILY, FONT_UI } from '../config.js';
import { TAU, rgba, roundRectPath, drawRoundRect } from './primitives.js';
import { drawSuitEmblem, drawPostmark } from './suits.js';
import { drawMotif } from './motifs.js';
import { drawMoth } from './crest.js';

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

  // upper-middle: faint postmark ring behind the card's own 52px motif
  drawPostmark(ctx, 79, 79, 54, PALETTE.ink, 0.16);
  drawMotif(ctx, card, 75, 82, 52, color);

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
