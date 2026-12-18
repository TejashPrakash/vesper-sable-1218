// VESPER & SABLE - screens, layout, buttons and input (Canvas text + art.js primitives)
import { getState, initGame, playCard, playerEndTurn } from './rules.js';
import { PALETTE, FONT_FAMILY, FONT_UI, CARD, LAYOUT, RIVALS, SUITS, TIMINGS, CANVAS } from './config.js';
import { formatIntent } from './ai.js';
import * as art from './art.js';
import * as anim from './anim.js';
import { initAudio, playDeal, playCardPlay, playHit, playWin, playLoss, playCombo } from './audio.js';

export const SCREENS = { TITLE: 'title', TABLE: 'table', WIN: 'win', LOSS: 'loss' };

export const BUTTONS = {
  begin: { x: 450, y: 562, w: 380, h: 64 },
  endTurn: { x: 1000, y: 720, w: 250, h: 56 },
  nextRival: { x: 480, y: 625, w: 320, h: 60 },
  tryAgain: { x: 366, y: 600, w: 260, h: 56 },
  returnTitle: { x: 654, y: 600, w: 260, h: 56 }
};

let currentScreen = SCREENS.TITLE;
let canvas = null;
let ctx2d = null;
let currentRivalIndex = 0;
let hoverCardIndex = -1;
let selectedCardIndex = -1;
let hoverButton = null;
let slideAnim = null;
let popups = [];
let shakeState = null;
let dust = null;
let confetti = null;
let audioReady = false;
let screenStarted = 0;

function ensureAudio() {
  if (audioReady) return;
  audioReady = true;
  try { initAudio(); } catch (e) { /* audio optional */ }
}

function querySeed() {
  try {
    const n = parseInt(new URLSearchParams(window.location.search).get('seed') || '1', 10);
    return Number.isFinite(n) ? n : 1;
  } catch (e) {
    return 1;
  }
}

export function initUI(canvasEl) {
  canvas = canvasEl;
  ctx2d = canvas.getContext('2d');
  canvas.width = CANVAS.width;
  canvas.height = CANVAS.height;
  if (!dust) dust = anim.createDust(46, querySeed() * 31 + 7);
  if (!confetti) confetti = anim.createConfetti(querySeed(), 60);

  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mouseleave', () => {
    hoverCardIndex = -1;
    hoverButton = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', handleClick);
  canvas.addEventListener('contextmenu', handleRightClick);
  window.addEventListener('keydown', handleKeyDown);
}

export function setScreen(screen) {
  currentScreen = screen;
  hoverCardIndex = -1;
  selectedCardIndex = -1;
  hoverButton = null;
  slideAnim = null;
  popups = [];
  shakeState = null;
  screenStarted = performance.now();
  if (canvas) canvas.style.cursor = 'default';
}

export function getCurrentScreen() {
  return currentScreen;
}

function pointerPosition(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (CANVAS.width / rect.width),
    y: (e.clientY - rect.top) * (CANVAS.height / rect.height)
  };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function handLayout(count) {
  const w = CARD.width;
  const h = CARD.height;
  const n = Math.max(0, count);
  const spacing = n > 1 ? Math.min(CARD.fanSpacing, 620 / (n - 1)) : 0;
  const total = w + spacing * Math.max(0, n - 1);
  const startX = 600 - total / 2;
  const y = LAYOUT.hand.y;
  const cards = [];
  for (let i = 0; i < n; i++) {
    const mid = (n - 1) / 2;
    const angle = n > 1 ? (i - mid) * 0.02 : 0;
    cards.push({ i, x: startX + i * spacing, y, w, h, rotation: angle });
  }
  return cards;
}

function lineLayout(count, top) {
  const w = LAYOUT.lineCard.width;
  const h = LAYOUT.lineCard.height;
  const n = Math.max(0, count);
  const gap = 18;
  const total = n * w + Math.max(0, n - 1) * gap;
  const startX = 600 - total / 2;
  const cards = [];
  for (let i = 0; i < n; i++) {
    cards.push({ i, x: startX + i * (w + gap), y: top, w, h });
  }
  return cards;
}

function drawCenteredText(ctx, text, x, y, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function spacedTextWidth(ctx, text, spacing) {
  let width = 0;
  for (const ch of text) width += ctx.measureText(ch).width + spacing;
  return width - spacing;
}

function drawSpacedText(ctx, text, x, y, font, color, spacing = 2, align = 'center') {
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

function drawButton(ctx, rect, label, opts = {}) {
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

// ---- Title screen ----
export function drawTitleScreen(ctx, time = 0) {
  art.drawNightBackground(ctx);
  if (dust) anim.drawDust(ctx, dust, time);

  // corner tag
  ctx.save();
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('A card duel for one player against the Sable Postmaster', 28, 34);
  ctx.restore();

  // guild crest
  art.drawGlow(ctx, 640, 190, 190, PALETTE.lamp, 0.16);
  art.drawGuildCrest(ctx, 640, 190, 110);

  // title with dark edge and soft glow
  ctx.save();
  ctx.font = `bold 92px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#141024';
  ctx.lineWidth = 4.5;
  ctx.strokeText('VESPER & SABLE', 640, 390);
  const tg = ctx.createLinearGradient(0, 320, 0, 400);
  tg.addColorStop(0, '#f8dc86');
  tg.addColorStop(0.5, PALETTE.gold);
  tg.addColorStop(1, PALETTE.goldDark);
  ctx.shadowColor = art.rgba(PALETTE.gold, 0.55);
  ctx.shadowBlur = 24;
  ctx.fillStyle = tg;
  ctx.fillText('VESPER & SABLE', 640, 390);
  ctx.restore();

  drawSpacedText(ctx, 'DUEL OF THE NIGHT POST', 640, 446, `22px ${FONT_FAMILY}`, art.rgba(PALETTE.cream, 0.92), 5);

  ctx.save();
  ctx.font = `18px ${FONT_FAMILY}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.88);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play dispatches to your line. End the turn to deliver.', 640, 496);
  ctx.fillText("First to drop the rival's seals wins.", 640, 520);
  ctx.restore();

  drawButton(ctx, BUTTONS.begin, 'Begin the Night Round', {
    hovered: hoverButton === 'begin',
    font: `bold 24px ${FONT_FAMILY}`,
    radius: 18
  });

  drawCenteredText(
    ctx,
    'Click a card or press 1-5 to play \u00b7 Space ends the turn \u00b7 R restarts \u00b7 Esc title',
    640, 748, `14px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.55)
  );
}

// ---- Table screen ----
function drawTopBar(ctx, state) {
  const rival = RIVALS[currentRivalIndex] || RIVALS[0];
  const now = performance.now();
  const shake = shakeOffsetSafe(now, shakeState);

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

function shakeOffsetSafe(now, shake) {
  if (!shake) return { rival: 0, player: 0 };
  const r = anim.shakeOffset(now, shake.start, TIMINGS.shake * 1000, 7);
  return {
    rival: shake.target === 'rival' ? r.x : 0,
    player: shake.target === 'player' ? r.x : 0
  };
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

function drawDispatchLine(ctx, line, top, isRival, time) {
  const cards = (line || []).slice(-3);
  const boxes = lineLayout(cards.length, top);
  for (let i = 0; i < cards.length; i++) {
    const b = boxes[i];
    const isSliding = !isRival && slideAnim && i === cards.length - 1;
    if (isSliding) continue;
    art.drawCardFace(ctx, cards[i], b.x, b.y, b.w, b.h);
  }
  // played card slides from hand to line over 300 ms
  if (!isRival && slideAnim && cards.length) {
    const elapsed = (time - slideAnim.started) / 1000;
    if (elapsed < TIMINGS.slide) {
      const k = anim.easeOutCubic(Math.max(0, elapsed / TIMINGS.slide));
      const b = boxes[boxes.length - 1];
      const from = slideAnim.from;
      const x = anim.tween(from.x, b.x, k);
      const y = anim.tween(from.y, b.y, k);
      const w = anim.tween(from.w, b.w, k);
      const h = anim.tween(from.h, b.h, k);
      const rot = anim.tween(from.rotation || 0, 0, k);
      art.drawCardFace(ctx, cards[cards.length - 1], x, y, w, h, { rotation: rot, glow: k < 0.9 });
    } else {
      slideAnim = null;
    }
  }
}

function drawLineLabel(ctx, text, yCenter) {
  ctx.save();
  ctx.translate(1252, yCenter);
  ctx.rotate(-Math.PI / 2);
  drawSpacedText(ctx, text, 0, 0, `bold 10px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.48), 0.8, 'center');
  ctx.restore();
}

function drawDivider(ctx) {
  const y = LAYOUT.divider.y + LAYOUT.divider.height / 2;
  ctx.save();
  ctx.strokeStyle = art.rgba(PALETTE.gold, 0.38);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(86, y);
  ctx.lineTo(500, y);
  ctx.moveTo(780, y);
  ctx.lineTo(1194, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(10,16,36,0.55)';
  art.roundRectPath(ctx, 522, y - 11, 236, 22, 11);
  ctx.fill();
  drawCenteredText(ctx, 'lines deliver when the turn ends', 640, y + 1, `${12}px ${FONT_FAMILY}`, art.rgba(PALETTE.cream, 0.6));
  ctx.restore();
}

function drawIntentStrip(ctx, state) {
  const yMid = LAYOUT.intent.y + LAYOUT.intent.height / 2 - 2;
  const intent = formatIntent(state.rivalHand, 3);
  ctx.save();
  ctx.font = `15px ${FONT_UI}`;
  const textW = ctx.measureText(intent).width;
  const chipW = Math.min(760, textW + 72);
  art.drawRoundRect(ctx, 24, yMid - 22, chipW, 44, 22, 'rgba(8,14,32,0.76)', art.rgba(PALETTE.violet, 0.35), 1.2);
  // violet dot
  art.drawGlow(ctx, 52, yMid, 22, PALETTE.violet, 0.35);
  ctx.beginPath();
  ctx.arc(52, yMid, 7, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.violet;
  ctx.fill();
  ctx.strokeStyle = art.rgba('#b79be0', 0.9);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(intent, 72, yMid + 1);
  ctx.restore();

  // your wax pips right: 3 gold coins 28px, spent hollow
  const pipY = yMid;
  drawSpacedText(ctx, 'WAX', 1128, pipY + 1, `bold 10px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.45), 1.2, 'right');
  for (let i = 0; i < 3; i++) {
    const cx = 1166 + i * 38;
    art.drawWaxCoin(ctx, cx, pipY, 14, i < state.wax);
  }
}

function drawHand(ctx, state, time) {
  const hand = state.hand || [];
  const boxes = handLayout(hand.length);
  const active = hoverCardIndex >= 0 && hoverCardIndex < hand.length
    ? hoverCardIndex
    : (selectedCardIndex >= 0 && selectedCardIndex < hand.length ? selectedCardIndex : -1);
  const drawOne = (i) => {
    const b = boxes[i];
    const isActive = i === active;
    const lift = isActive ? CARD.hoverLift : 0;
    const card = hand[i];
    const isSliding = slideAnim && slideAnim.card === card;
    if (isSliding) return;
    art.drawCardFace(ctx, card, b.x, b.y - lift, b.w, b.h, {
      rotation: isActive ? 0 : b.rotation,
      glow: isActive
    });
  };
  for (let i = 0; i < hand.length; i++) if (i !== active) drawOne(i);
  if (active >= 0) drawOne(active);
}

function drawBottomCorners(ctx, state) {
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
    hovered: hoverButton === 'endTurn',
    font: `bold 20px ${FONT_FAMILY}`,
    radius: 14
  });
  drawCenteredText(
    ctx,
    `Deck ${state.deck.length} \u00b7 Discard ${state.discard.length}`,
    1125, 792, `13px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.52)
  );
}

export function drawTableScreen(ctx, state, time = 0, showHand = true) {
  art.drawTableBackground(ctx);

  drawTopBar(ctx, state);
  drawRivalHand(ctx, state);

  const rivalPower = (state.rivalDispatchLine || []).reduce((sum, c) => sum + (c.power || 0), 0);
  const playerPower = (state.dispatchLine || []).reduce((sum, c) => sum + (c.power || 0), 0);

  drawDispatchLine(ctx, state.rivalDispatchLine, LAYOUT.rivalLine.y + 3, true, time);
  drawLineLabel(ctx, `SABLE DISPATCH \u00b7 ${rivalPower} POWER`, LAYOUT.rivalLine.y + LAYOUT.rivalLine.height / 2);
  drawDivider(ctx);
  drawDispatchLine(ctx, state.dispatchLine, LAYOUT.playerLine.y + 3, false, time);
  drawLineLabel(ctx, `VESPER DISPATCH \u00b7 ${playerPower} POWER`, LAYOUT.playerLine.y + LAYOUT.playerLine.height / 2);

  if (showHand) {
    drawIntentStrip(ctx, state);
    drawHand(ctx, state, time);
  }
  drawBottomCorners(ctx, state);

  anim.drawPopups(ctx, popups, performance.now());
}

// ---- Win screen ----
export function drawWinScreen(ctx, state, time = 0) {
  const rival = RIVALS[currentRivalIndex] || RIVALS[0];
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#080d1e');
  bg.addColorStop(0.55, '#142044');
  bg.addColorStop(1, '#1d2a52');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  art.drawGlow(ctx, 640, 240, 460, PALETTE.gold, 0.22);
  art.drawRadialRays(ctx, 640, 240, 24, 900, time * TIMINGS.raySpin, PALETTE.gold, 0.14);
  if (confetti) anim.drawConfetti(ctx, confetti, time);

  art.drawGuildCrest(ctx, 640, 230, 128);

  // title gold with dark edge and soft glow
  ctx.save();
  ctx.font = `bold 72px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#141024';
  ctx.lineWidth = 4;
  ctx.strokeText('THE LAST POST IS YOURS', 640, 470);
  const tg = ctx.createLinearGradient(0, 410, 0, 478);
  tg.addColorStop(0, '#f8dc86');
  tg.addColorStop(0.55, PALETTE.gold);
  tg.addColorStop(1, PALETTE.goldDark);
  ctx.shadowColor = art.rgba(PALETTE.gold, 0.5);
  ctx.shadowBlur = 20;
  ctx.fillStyle = tg;
  ctx.fillText('THE LAST POST IS YOURS', 640, 470);
  ctx.restore();

  drawCenteredText(ctx, `${rival.name} has been defeated`, 640, 530, `24px ${FONT_FAMILY}`, PALETTE.cream);
  drawCenteredText(
    ctx,
    `Seals left ${Math.max(0, state.playerSeals)} \u00b7 Turns ${state.turn}`,
    640, 566, `16px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.62)
  );

  const hasNext = currentRivalIndex + 1 < RIVALS.length;
  drawButton(ctx, BUTTONS.nextRival, hasNext ? 'Next Rival' : 'Return to Title', {
    hovered: hoverButton === 'nextRival',
    font: `bold 24px ${FONT_FAMILY}`,
    radius: 16
  });
}

// ---- Loss screen ----
export function drawLossScreen(ctx, state, time = 0) {
  drawTableScreen(ctx, state, time, false);
  // dim the real final board to ~35% brightness with a dark overlay
  ctx.fillStyle = 'rgba(4,8,20,0.58)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(0, 0, 1280, 800);

  art.drawEclipse(ctx, 640, 198, 84);

  ctx.save();
  ctx.font = `bold 68px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8,6,14,0.85)';
  ctx.lineWidth = 4;
  ctx.strokeText('THE NIGHT POST CLOSES', 640, 430);
  ctx.shadowColor = art.rgba(PALETTE.crimson, 0.45);
  ctx.shadowBlur = 18;
  ctx.fillStyle = PALETTE.crimson;
  ctx.fillText('THE NIGHT POST CLOSES', 640, 430);
  ctx.restore();

  drawCenteredText(
    ctx,
    'Your seals were broken by the Sable Postmaster',
    640, 485, `22px ${FONT_FAMILY}`, PALETTE.cream
  );

  art.drawRoundRect(ctx, 342, 572, 596, 112, 22, 'rgba(6,10,24,0.88)', art.rgba(PALETTE.gold, 0.28), 1.5);

  drawButton(ctx, BUTTONS.tryAgain, 'Try Again', {
    hovered: hoverButton === 'tryAgain',
    font: `bold 23px ${FONT_FAMILY}`,
    radius: 14
  });
  drawButton(ctx, BUTTONS.returnTitle, 'Return to Title', {
    hovered: hoverButton === 'returnTitle',
    style: 'outline',
    font: `bold 21px ${FONT_FAMILY}`,
    radius: 14
  });
}

// ---- Actions ----
function startGame(index) {
  currentRivalIndex = index;
  initGame(RIVALS[index].seals);
  setScreen(SCREENS.TABLE);
  try { playDeal(); } catch (e) { /* audio optional */ }
}

function nextRivalAction() {
  const next = currentRivalIndex + 1;
  if (next < RIVALS.length) startGame(next);
  else setScreen(SCREENS.TITLE);
}

function tryAgainAction() {
  initGame(RIVALS[currentRivalIndex].seals);
  setScreen(SCREENS.TABLE);
  try { playDeal(); } catch (e) { /* audio optional */ }
}

function playCardAt(index) {
  const state = getState();
  if (!state || state.gameOver) return;
  const card = state.hand[index];
  if (!card || card.held) return;
  const boxes = handLayout(state.hand.length);
  const from = { ...boxes[index] };
  const beforeSuits = state.cardsPlayedThisTurn
    ? state.cardsPlayedThisTurn.filter((e) => e.player === 'player' && e.suit === card.suit).length
    : 0;
  const played = playCard(index, true);
  if (!played) return;
  slideAnim = { card: played, from, started: performance.now() };
  selectedCardIndex = -1;
  hoverCardIndex = -1;
  try { playCardPlay(); } catch (e) { /* audio optional */ }
  const afterSuits = state.cardsPlayedThisTurn
    ? state.cardsPlayedThisTurn.filter((e) => e.player === 'player' && e.suit === card.suit).length
    : 0;
  if (beforeSuits < 2 && afterSuits === 2) {
    try { playCombo(); } catch (e) { /* audio optional */ }
  }
}

function endTurnAction() {
  const state = getState();
  if (!state || state.gameOver) return;
  const rivalBefore = state.rivalSeals;
  const playerBefore = state.playerSeals;
  slideAnim = null;
  hoverCardIndex = -1;
  selectedCardIndex = -1;
  playerEndTurn();
  const now = performance.now();
  const rivalDmg = rivalBefore - state.rivalSeals;
  const playerDmg = playerBefore - state.playerSeals;
  if (rivalDmg > 0) {
    anim.spawnPopup(popups, 114, 96, `-${rivalDmg}`, PALETTE.crimson);
    shakeState = { start: now, target: 'rival' };
  }
  if (playerDmg > 0) {
    anim.spawnPopup(popups, 1170, 96, `-${playerDmg}`, PALETTE.crimson);
    shakeState = { start: now, target: 'player' };
  }
  if (rivalDmg > 0 || playerDmg > 0) {
    try { playHit(); } catch (e) { /* audio optional */ }
  }
  if (state.gameOver) {
    if (state.winner === 'player') {
      setScreen(SCREENS.WIN);
      try { playWin(); } catch (e) { /* audio optional */ }
    } else {
      setScreen(SCREENS.LOSS);
      try { playLoss(); } catch (e) { /* audio optional */ }
    }
  }
}

function hitCard(p) {
  const state = getState();
  if (!state) return -1;
  const hand = state.hand || [];
  const boxes = handLayout(hand.length);
  for (let i = hand.length - 1; i >= 0; i--) {
    const b = boxes[i];
    const top = b.y - (i === hoverCardIndex ? CARD.hoverLift : 0) - 10;
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= top && p.y <= b.y + b.h) return i;
  }
  return -1;
}

function handleMouseMove(e) {
  if (!canvas) return;
  const p = pointerPosition(e);
  hoverCardIndex = -1;
  hoverButton = null;
  let overButton = false;
  let overCard = false;

  if (currentScreen === SCREENS.TITLE) {
    if (inRect(p, BUTTONS.begin)) { hoverButton = 'begin'; overButton = true; }
  } else if (currentScreen === SCREENS.TABLE) {
    if (inRect(p, BUTTONS.endTurn)) { hoverButton = 'endTurn'; overButton = true; }
    const idx = hitCard(p);
    if (idx >= 0) { hoverCardIndex = idx; overCard = true; }
  } else if (currentScreen === SCREENS.WIN) {
    if (inRect(p, BUTTONS.nextRival)) { hoverButton = 'nextRival'; overButton = true; }
  } else if (currentScreen === SCREENS.LOSS) {
    if (inRect(p, BUTTONS.tryAgain)) { hoverButton = 'tryAgain'; overButton = true; }
    else if (inRect(p, BUTTONS.returnTitle)) { hoverButton = 'returnTitle'; overButton = true; }
  }
  canvas.style.cursor = (overButton || overCard) ? 'pointer' : 'default';
}

function handleClick(e) {
  if (!canvas) return;
  ensureAudio();
  const p = pointerPosition(e);
  if (currentScreen === SCREENS.TITLE) {
    if (inRect(p, BUTTONS.begin)) startGame(0);
  } else if (currentScreen === SCREENS.TABLE) {
    if (inRect(p, BUTTONS.endTurn)) { endTurnAction(); return; }
    const idx = hitCard(p);
    if (idx >= 0) playCardAt(idx);
  } else if (currentScreen === SCREENS.WIN) {
    if (inRect(p, BUTTONS.nextRival)) nextRivalAction();
  } else if (currentScreen === SCREENS.LOSS) {
    if (inRect(p, BUTTONS.tryAgain)) tryAgainAction();
    else if (inRect(p, BUTTONS.returnTitle)) setScreen(SCREENS.TITLE);
  }
}

function handleRightClick(e) {
  e.preventDefault();
  if (!canvas || currentScreen !== SCREENS.TABLE) return;
  const p = pointerPosition(e);
  const idx = hitCard(p);
  if (idx >= 0) {
    const card = getState().hand[idx];
    if (card) card.held = !card.held;
  }
}

function handleKeyDown(e) {
  if (!canvas) return;
  const key = e.key;
  if (currentScreen === SCREENS.TITLE) {
    if (key === 'Enter' || key === ' ') { ensureAudio(); e.preventDefault(); startGame(0); }
    return;
  }
  if (currentScreen === SCREENS.TABLE) {
    ensureAudio();
    if (key === 'Enter' || key === ' ') { e.preventDefault(); endTurnAction(); }
    else if (key >= '1' && key <= '5') {
      const idx = parseInt(key, 10) - 1;
      const state = getState();
      if (state && idx < state.hand.length) playCardAt(idx);
    } else if (key === 'r' || key === 'R') {
      initGame(RIVALS[currentRivalIndex].seals);
      setScreen(SCREENS.TABLE);
    } else if (key === 'Escape') {
      setScreen(SCREENS.TITLE);
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const state = getState();
      if (!state || !state.hand.length) return;
      const dir = key === 'ArrowRight' ? 1 : -1;
      selectedCardIndex = selectedCardIndex < 0
        ? (dir > 0 ? 0 : state.hand.length - 1)
        : (selectedCardIndex + dir + state.hand.length) % state.hand.length;
      e.preventDefault();
    }
  } else if (currentScreen === SCREENS.WIN) {
    if (key === 'Enter' || key === ' ') { ensureAudio(); e.preventDefault(); nextRivalAction(); }
    else if (key === 'Escape') setScreen(SCREENS.TITLE);
  } else if (currentScreen === SCREENS.LOSS) {
    if (key === 'Enter' || key === ' ') { ensureAudio(); e.preventDefault(); tryAgainAction(); }
    else if (key === 'Escape') setScreen(SCREENS.TITLE);
  }
}
