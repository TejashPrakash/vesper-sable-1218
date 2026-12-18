// VESPER & SABLE - table screen drawing: plates, lines, combos, intent strip, hand
import { getCombos, linePower, getActiveBoon } from '../rules.js';
import { PALETTE, FONT_FAMILY, FONT_UI, CARD, LAYOUT, RIVALS, SUITS, TIMINGS, CANVAS, WAX_PER_TURN } from '../config.js';
import { formatIntent, formatCounter } from '../ai.js';
import { formatHint } from '../hint.js';
import * as art from '../art.js';
import { sampleSlide } from '../fx/deal.js';
import { shakeOffset } from '../fx/shake.js';
import { drawPopups } from '../fx/particles.js';
import { handLayout, lineLayout } from './layout.js';
import { drawCenteredText, drawSpacedText, drawButton } from './widgets.js';
import { BUTTONS } from './view.js';

function shakeOffsetSafe(now, shake) {
  if (!shake) return { rival: 0, player: 0 };
  const r = shakeOffset(now, shake.start, TIMINGS.shake * 1000, 7);
  return {
    rival: shake.target === 'rival' ? r.x : 0,
    player: shake.target === 'player' ? r.x : 0
  };
}

function drawTopBar(ctx, state, view) {
  const rival = RIVALS[view.rivalIndex] || RIVALS[0];
  const now = performance.now();
  const shake = shakeOffsetSafe(now, view.shakeState);

  // rival plate (left)
  art.drawRoundRect(ctx, 20, 12, 360, 60, 14, 'rgba(8,14,32,0.55)', art.rgba(PALETTE.gold, 0.18), 1);
  ctx.save();
  ctx.translate(shake.rival, 0);
  art.drawShield(ctx, 48, 42, 28, PALETTE.gold);
  ctx.font = `bold 44px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(Math.max(0, state.rivalSeals)), 68, 58);
  ctx.font = `bold 22px ${FONT_FAMILY}`;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(rival.name, 140, 36);
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.55);
  ctx.fillText(rival.title, 140, 56);
  ctx.restore();

  // your plate (right, mirrored)
  art.drawRoundRect(ctx, 900, 12, 360, 60, 14, 'rgba(8,14,32,0.55)', art.rgba(PALETTE.gold, 0.18), 1);
  ctx.save();
  ctx.translate(shake.player, 0);
  art.drawShield(ctx, 1232, 42, 28, PALETTE.gold);
  ctx.font = `bold 44px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(Math.max(0, state.playerSeals)), 1212, 58);
  ctx.font = `bold 22px ${FONT_FAMILY}`;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Vesper', 1140, 36);
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.55);
  ctx.fillText('Gold Guild Courier', 1140, 56);
  ctx.restore();

  // active boon badge chip under Vesper, only when one is active
  const boon = (state && state.boon) || getActiveBoon();
  if (boon) {
    ctx.save();
    const label = `BOON: ${boon.name}`;
    ctx.font = `bold 11px ${FONT_UI}`;
    const textW = ctx.measureText(label).width;
    const chipW = textW + 40;
    const chipH = 24;
    const chipX = 1258 - chipW;
    const chipY = 78;
    art.drawRoundRect(ctx, chipX, chipY, chipW, chipH, 12, 'rgba(8,14,32,0.88)', art.rgba(PALETTE.gold, 0.72), 1.2);
    art.drawBoonGlyph(ctx, boon.glyph, chipX + 15, chipY + chipH / 2, 16);
    ctx.fillStyle = PALETTE.goldLight;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, chipX + 28, chipY + chipH / 2 + 0.5);
    ctx.restore();
  }

  // centre round chip TURN 4
  ctx.beginPath();
  ctx.arc(640, 42, 34, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8,14,32,0.82)';
  ctx.fill();
  ctx.strokeStyle = art.rgba(PALETTE.gold, 0.85);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 42, 28, 0, Math.PI * 2);
  ctx.strokeStyle = art.rgba(PALETTE.gold, 0.25);
  ctx.lineWidth = 1;
  ctx.stroke();
  drawCenteredText(ctx, `TURN ${state.turn + 1}`, 640, 43, `bold 13px ${FONT_UI}`, PALETTE.cream);
}

function drawRivalHand(ctx, state) {
  const count = Math.min(5, state.rivalHand ? state.rivalHand.length : 0);
  if (count <= 0) return;
  const w = CARD.backWidth;
  const h = CARD.backHeight;
  const spacing = 66;
  const total = w + (count - 1) * spacing;
  const startX = 640 - total / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, LAYOUT.rivalHand.y - 2, CANVAS.width, LAYOUT.rivalHand.height + 4);
  ctx.clip();
  for (let i = 0; i < count; i++) {
    const mid = (count - 1) / 2;
    const rot = (i - mid) * 0.055;
    art.drawCardBack(ctx, startX + i * spacing, LAYOUT.rivalHand.y + 2, w, h, { rotation: rot });
  }
  ctx.restore();
  // soft blend under the peeking hand
  const g = ctx.createLinearGradient(0, LAYOUT.rivalHand.y + LAYOUT.rivalHand.height - 12, 0, LAYOUT.rivalHand.y + LAYOUT.rivalHand.height + 6);
  g.addColorStop(0, 'rgba(10,16,36,0)');
  g.addColorStop(1, 'rgba(10,16,36,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, LAYOUT.rivalHand.y + LAYOUT.rivalHand.height - 12, CANVAS.width, 18);
}

function drawDispatchLine(ctx, line, top, isRival, view) {
  const cards = (line || []).slice(-3);
  const boxes = lineLayout(cards.length, top);
  const slide = view.slideAnim;
  for (let i = 0; i < cards.length; i++) {
    const b = boxes[i];
    const isSliding = !isRival && slide && i === cards.length - 1;
    if (isSliding) continue;
    art.drawCardFace(ctx, cards[i], b.x, b.y, b.w, b.h);
  }
  // played card slides from hand to line over 300 ms
  if (!isRival && slide && cards.length) {
    const sample = sampleSlide(slide, boxes[boxes.length - 1]);
    if (sample.done) {
      view.slideAnim = null;
    } else {
      art.drawCardFace(ctx, cards[cards.length - 1], sample.x, sample.y, sample.w, sample.h, {
        rotation: sample.rotation,
        glow: sample.glow
      });
    }
  }
}

function drawComboBanner(ctx, combos, lineTop) {
  const suitCombos = combos.filter((combo) => combo.kind !== 'matched');
  if (!suitCombos.length) return;
  const text = suitCombos.map((combo) => combo.label).join('  \u00b7  ');
  ctx.save();
  ctx.font = `bold 13px ${FONT_UI}`;
  const w = Math.max(200, ctx.measureText(text).width + 46);
  const h = 26;
  const x = 640 - w / 2;
  const y = lineTop - 28;
  art.drawGlow(ctx, 640, y + h / 2, w * 0.72, PALETTE.gold, 0.38);
  ctx.shadowColor = art.rgba(PALETTE.gold, 0.85);
  ctx.shadowBlur = 18;
  art.roundRectPath(ctx, x, y, w, h, 13);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(46,30,16,0.97)');
  g.addColorStop(0.55, 'rgba(24,20,38,0.97)');
  g.addColorStop(1, 'rgba(12,12,28,0.97)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  art.roundRectPath(ctx, x + 2.5, y + 2.5, w - 5, h - 5, 10.5);
  ctx.strokeStyle = art.rgba(PALETTE.goldLight, 0.28);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = `bold 13px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, y + h / 2 + 0.5);
  ctx.restore();
}

function drawComboChip(ctx, combos) {
  if (!combos.length) return;
  const lineH = 17;
  const h = 26 + combos.length * lineH;
  ctx.save();
  ctx.font = `bold 11px ${FONT_UI}`;
  const maxLabel = Math.max(...combos.map((combo) => ctx.measureText(combo.label).width));
  const w = Math.max(160, maxLabel + 42);
  const x = 24;
  const y = LAYOUT.playerLine.y + (LAYOUT.playerLine.height - h) / 2;
  art.drawRoundRect(ctx, x, y, w, h, 10, 'rgba(8,14,32,0.84)', art.rgba(PALETTE.gold, 0.5), 1.2);
  drawSpacedText(ctx, 'ACTIVE COMBOS', x + 12, y + 13, `bold 9px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.55), 0.8, 'left');
  combos.forEach((combo, i) => {
    const cy = y + 29 + i * lineH;
    const suit = SUITS[combo.suit] || SUITS.WAX;
    ctx.beginPath();
    ctx.arc(x + 17, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = combo.kind === 'matched' ? PALETTE.gold : suit.glow;
    ctx.fill();
    ctx.font = `bold 11px ${FONT_UI}`;
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(combo.label, x + 27, cy + 0.5);
  });
  ctx.restore();
}

function drawLineLabel(ctx, text, yCenter) {
  ctx.save();
  ctx.translate(1252, yCenter);
  ctx.rotate(-Math.PI / 2);
  drawSpacedText(ctx, text, 0, 0, `bold 10px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.48), 0.8, 'center');
  ctx.restore();
}

function drawMatchedCostTag(ctx, combos, yCenter) {
  const combo = combos.find((c) => c.kind === 'matched');
  if (!combo) return;
  ctx.save();
  ctx.font = `bold 10px ${FONT_UI}`;
  const text = combo.tag;
  const w = ctx.measureText(text).width + 20;
  const h = 20;
  const x = 1236 - w;
  const y = yCenter - h / 2;
  art.drawRoundRect(ctx, x, y, w, h, 10, 'rgba(8,14,32,0.86)', PALETTE.gold, 1.2);
  ctx.fillStyle = PALETTE.goldLight;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 10, y + h / 2 + 0.5);
  ctx.restore();
}

function drawDivider(ctx, shiftTag = false) {
  const y = LAYOUT.divider.y + LAYOUT.divider.height / 2;
  const tagX = shiftTag ? 985 : 640;
  ctx.save();
  ctx.strokeStyle = art.rgba(PALETTE.gold, 0.38);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  if (shiftTag) {
    ctx.moveTo(86, y);
    ctx.lineTo(500, y);
    ctx.moveTo(780, y);
    ctx.lineTo(850, y);
    ctx.moveTo(1120, y);
    ctx.lineTo(1194, y);
  } else {
    ctx.moveTo(86, y);
    ctx.lineTo(500, y);
    ctx.moveTo(780, y);
    ctx.lineTo(1194, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = shiftTag ? 'rgba(10,16,36,0.78)' : 'rgba(10,16,36,0.55)';
  art.roundRectPath(ctx, tagX - 118, y - 11, 236, 22, 11);
  ctx.fill();
  drawCenteredText(ctx, 'lines deliver when the turn ends', tagX, y + 1, `12px ${FONT_FAMILY}`, art.rgba(PALETTE.cream, 0.6));
  ctx.restore();
}

function drawIntentStrip(ctx, state) {
  const row1Y = LAYOUT.intent.y + 18;
  const row2Y = LAYOUT.intent.y + 50;
  const intent = formatIntent(state.rivalHand, 3);
  const counter = formatCounter(state.rivalHand, 3);
  const hint = formatHint(state);

  ctx.save();
  // row 1: rival plan chip
  ctx.font = `14px ${FONT_UI}`;
  const textW = ctx.measureText(intent).width;
  const chipW = Math.min(700, textW + 62);
  art.drawRoundRect(ctx, 24, row1Y - 16, chipW, 32, 16, 'rgba(8,14,32,0.78)', art.rgba(PALETTE.violet, 0.42), 1.2);
  art.drawGlow(ctx, 46, row1Y, 18, PALETTE.violet, 0.35);
  ctx.beginPath();
  ctx.arc(46, row1Y, 6, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.violet;
  ctx.fill();
  ctx.strokeStyle = art.rgba('#b79be0', 0.9);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(intent, 62, row1Y + 1);

  // tiny violet counter tag beside the plan chip
  ctx.font = `bold 11px ${FONT_UI}`;
  const tagW = ctx.measureText(counter).width + 22;
  const tagX = 24 + chipW + 8;
  art.drawRoundRect(ctx, tagX, row1Y - 11, tagW, 22, 11, 'rgba(45,28,78,0.88)', art.rgba(PALETTE.violet, 0.8), 1);
  ctx.fillStyle = '#d9c8f7';
  ctx.fillText(counter, tagX + 11, row1Y + 0.5);

  // row 2: suggested play hint
  ctx.font = `13px ${FONT_UI}`;
  const hintW = ctx.measureText(hint).width + 44;
  art.drawRoundRect(ctx, 24, row2Y - 12, hintW, 24, 12, 'rgba(8,14,32,0.52)', art.rgba(PALETTE.lamp, 0.2), 1);
  art.drawGlow(ctx, 42, row2Y, 12, PALETTE.lamp, 0.25);
  ctx.beginPath();
  ctx.arc(42, row2Y, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.lamp;
  ctx.fill();
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.85);
  ctx.fillText(hint, 54, row2Y + 0.5);
  ctx.restore();

  // your wax pips right: gold coins 28px, spent hollow
  const boon = (state && state.boon) || getActiveBoon();
  const baseWax = WAX_PER_TURN + (boon && boon.id === 'bright_lamp' ? 1 : 0);
  const waxSlots = Math.max(baseWax, state.wax || 0);
  const spacing = waxSlots > 3 ? 34 : 38;
  const firstCoinX = 1242 - (waxSlots - 1) * spacing;
  drawSpacedText(ctx, 'WAX', firstCoinX - 38, row1Y + 1, `bold 10px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.45), 1.2, 'right');
  for (let i = 0; i < waxSlots; i++) {
    art.drawWaxCoin(ctx, firstCoinX + i * spacing, row1Y, 14, i < state.wax);
  }
}

function drawHand(ctx, state, view) {
  const hand = state.hand || [];
  const boxes = handLayout(hand.length);
  const active = view.hoverCardIndex >= 0 && view.hoverCardIndex < hand.length
    ? view.hoverCardIndex
    : (view.selectedCardIndex >= 0 && view.selectedCardIndex < hand.length ? view.selectedCardIndex : -1);
  const drawOne = (i) => {
    const b = boxes[i];
    const isActive = i === active;
    const lift = isActive ? CARD.hoverLift : 0;
    const card = hand[i];
    const isSliding = view.slideAnim && view.slideAnim.card === card;
    if (isSliding) return;
    art.drawCardFace(ctx, card, b.x, b.y - lift, b.w, b.h, {
      rotation: isActive ? 0 : b.rotation,
      glow: isActive
    });
  };
  for (let i = 0; i < hand.length; i++) if (i !== active) drawOne(i);
  if (active >= 0) drawOne(active);
}

function drawBottomCorners(ctx, state, view) {
  // bottom-left seals plate big 48px
  art.drawRoundRect(ctx, 24, 716, 198, 72, 14, 'rgba(8,14,32,0.6)', art.rgba(PALETTE.gold, 0.24), 1.2);
  art.drawShield(ctx, 54, 752, 34, PALETTE.gold);
  drawSpacedText(ctx, 'SEALS', 82, 733, `bold 9px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.5), 1.2, 'left');
  ctx.save();
  ctx.font = `bold 48px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(Math.max(0, state.playerSeals)), 80, 771);
  ctx.restore();

  // bottom-right Send the Round + deck / discard
  drawButton(ctx, BUTTONS.endTurn, 'Send the Round', {
    hovered: view.hoverButton === 'endTurn',
    font: `bold 20px ${FONT_FAMILY}`,
    radius: 14
  });
  drawCenteredText(
    ctx,
    `Deck ${state.deck.length} \u00b7 Discard ${state.discard.length}`,
    1125, 792, `13px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.52)
  );
}

export function drawTableScreen(ctx, state, view, time = 0, showHand = true) {
  art.drawTableBackground(ctx);

  drawTopBar(ctx, state, view);
  drawRivalHand(ctx, state);

  const rivalCombos = getCombos(state, 'rival');
  const playerCombos = getCombos(state, 'player');
  const rivalPower = linePower(state, 'rival');
  const playerPower = linePower(state, 'player');

  drawDispatchLine(ctx, state.rivalDispatchLine, LAYOUT.rivalLine.y + 3, true, view);
  drawComboBanner(ctx, rivalCombos, LAYOUT.rivalLine.y + 3);
  const rivalLabelY = LAYOUT.rivalLine.y + LAYOUT.rivalLine.height / 2;
  drawLineLabel(ctx, `SABLE DISPATCH \u00b7 ${rivalPower} POWER`, rivalLabelY);
  drawMatchedCostTag(ctx, rivalCombos, rivalLabelY);
  drawDivider(ctx, playerCombos.length > 0);
  drawDispatchLine(ctx, state.dispatchLine, LAYOUT.playerLine.y + 3, false, view);
  drawComboBanner(ctx, playerCombos, LAYOUT.playerLine.y + 3);
  drawComboChip(ctx, playerCombos);
  const playerLabelY = LAYOUT.playerLine.y + LAYOUT.playerLine.height / 2;
  drawLineLabel(ctx, `VESPER DISPATCH \u00b7 ${playerPower} POWER`, playerLabelY);
  drawMatchedCostTag(ctx, playerCombos, playerLabelY);

  if (showHand) {
    drawIntentStrip(ctx, state);
    drawHand(ctx, state, view);
  }
  drawBottomCorners(ctx, state, view);

  drawPopups(ctx, view.popups, performance.now());
}
