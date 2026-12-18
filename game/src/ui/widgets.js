// VESPER & SABLE - reusable text and button widgets
import { PALETTE, FONT_FAMILY } from '../config.js';
import * as art from '../art.js';

export function drawCenteredText(ctx, text, x, y, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function spacedTextWidth(ctx, text, spacing) {
  let width = 0;
  for (const ch of text) width += ctx.measureText(ch).width + spacing;
  return width - spacing;
}

export function drawSpacedText(ctx, text, x, y, font, color, spacing = 2, align = 'center') {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const total = spacedTextWidth(ctx, text, spacing);
  let cur = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (const ch of text) {
    ctx.fillText(ch, cur, y);
    cur += ctx.measureText(ch).width + spacing;
  }
  ctx.restore();
}

export function drawButton(ctx, rect, label, opts = {}) {
  const hovered = opts.hovered;
  const style = opts.style || 'gold';
  ctx.save();
  art.roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, opts.radius ?? 16);
  if (style === 'gold') {
    ctx.shadowColor = hovered ? art.rgba(PALETTE.gold, 0.75) : 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = hovered ? 22 : 12;
    ctx.shadowOffsetY = hovered ? 0 : 4;
    const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
    g.addColorStop(0, hovered ? '#f8dc86' : PALETTE.goldLight);
    g.addColorStop(0.55, PALETTE.gold);
    g.addColorStop(1, PALETTE.goldDark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(27,27,43,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    art.roundRectPath(ctx, rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, (opts.radius ?? 16) - 2);
    ctx.strokeStyle = 'rgba(255,245,210,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawCenteredText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, opts.font || `bold 24px ${FONT_FAMILY}`, PALETTE.ink);
  } else {
    ctx.fillStyle = hovered ? 'rgba(246,238,219,0.12)' : 'rgba(10,16,36,0.45)';
    ctx.fill();
    ctx.strokeStyle = hovered ? PALETTE.gold : PALETTE.cream;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawCenteredText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, opts.font || `bold 24px ${FONT_FAMILY}`, PALETTE.cream);
  }
  ctx.restore();
}
