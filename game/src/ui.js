// VESPER & SABLE - UI input, actions and screen orchestration
import { getState, initGame, playCard, playerEndTurn, getBoons, setActiveBoon, clearActiveBoon } from './rules.js';
import { CANVAS, CARD, RIVALS, PALETTE } from './config.js';
import { SCREENS, BUTTONS, BOON_CARDS, view } from './ui/view.js';
import { handLayout } from './ui/layout.js';
import { drawTitleScreen as drawTitleModule } from './ui/title.js';
import { drawTableScreen as drawTableModule } from './ui/table.js';
import { drawWinScreen as drawWinModule } from './ui/win.js';
import { drawLossScreen as drawLossModule } from './ui/loss.js';
import { createDust, createConfetti, spawnPopup } from './fx/particles.js';
import { createSlide } from './fx/deal.js';
import { initAudio, playDeal, playCardPlay, playHit, playWin, playLoss, playCombo } from './audio.js';

export { SCREENS, BUTTONS };

let canvas = null;
let ctx2d = null;
let audioReady = false;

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
  if (!view.dust) view.dust = createDust(46, querySeed() * 31 + 7);
  if (!view.confetti) view.confetti = createConfetti(querySeed(), 60);

  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mouseleave', () => {
    view.hoverCardIndex = -1;
    view.hoverButton = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', handleClick);
  canvas.addEventListener('contextmenu', handleRightClick);
  window.addEventListener('keydown', handleKeyDown);
}

export function setScreen(screen) {
  view.screen = screen;
  view.hoverCardIndex = -1;
  view.selectedCardIndex = -1;
  view.hoverButton = null;
  view.slideAnim = null;
  view.popups = [];
  view.shakeState = null;
  view.started = performance.now();
  if (canvas) canvas.style.cursor = 'default';
}

export function getCurrentScreen() {
  return view.screen;
}

export function drawTitleScreen(ctx, time = 0) {
  drawTitleModule(ctx, view, time);
}

export function drawTableScreen(ctx, state, time = 0, showHand = true) {
  drawTableModule(ctx, state, view, time, showHand);
}

export function drawWinScreen(ctx, state, time = 0) {
  drawWinModule(ctx, state, view, time);
}

export function drawLossScreen(ctx, state, time = 0) {
  drawLossModule(ctx, state, view, time);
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

// ---- Actions ----
function startGame(index) {
  view.rivalIndex = index;
  initGame(RIVALS[index].seals);
  setScreen(SCREENS.TABLE);
  try { playDeal(); } catch (e) { /* audio optional */ }
}

function returnToTitleAction() {
  clearActiveBoon();
  view.rivalIndex = 0;
  setScreen(SCREENS.TITLE);
}

function nextRivalAction() {
  const next = view.rivalIndex + 1;
  if (next < RIVALS.length) {
    startGame(next);
  } else {
    returnToTitleAction();
  }
}

function tryAgainAction() {
  initGame(RIVALS[view.rivalIndex].seals);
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
  view.slideAnim = createSlide(played, from);
  view.selectedCardIndex = -1;
  view.hoverCardIndex = -1;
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
  view.slideAnim = null;
  view.hoverCardIndex = -1;
  view.selectedCardIndex = -1;
  playerEndTurn();
  const now = performance.now();
  const rivalDmg = rivalBefore - state.rivalSeals;
  const playerDmg = playerBefore - state.playerSeals;
  if (rivalDmg > 0) {
    spawnPopup(view.popups, 114, 96, `-${rivalDmg}`, PALETTE.crimson);
    view.shakeState = { start: now, target: 'rival' };
  }
  if (playerDmg > 0) {
    spawnPopup(view.popups, 1170, 96, `-${playerDmg}`, PALETTE.crimson);
    view.shakeState = { start: now, target: 'player' };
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
    const top = b.y - (i === view.hoverCardIndex ? CARD.hoverLift : 0) - 10;
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= top && p.y <= b.y + b.h) return i;
  }
  return -1;
}

function handleMouseMove(e) {
  if (!canvas) return;
  const p = pointerPosition(e);
  view.hoverCardIndex = -1;
  view.hoverButton = null;
  let overButton = false;
  let overCard = false;

  if (view.screen === SCREENS.TITLE) {
    if (inRect(p, BUTTONS.begin)) { view.hoverButton = 'begin'; overButton = true; }
  } else if (view.screen === SCREENS.TABLE) {
    if (inRect(p, BUTTONS.endTurn)) { view.hoverButton = 'endTurn'; overButton = true; }
    const idx = hitCard(p);
    if (idx >= 0) { view.hoverCardIndex = idx; overCard = true; }
  } else if (view.screen === SCREENS.WIN) {
    if (inRect(p, BUTTONS.nextRival)) {
      view.hoverButton = 'nextRival';
      overButton = true;
    } else {
      const boons = getBoons();
      for (let i = 0; i < boons.length && i < BOON_CARDS.length; i++) {
        if (inRect(p, BOON_CARDS[i])) {
          view.hoverButton = `boon:${i}`;
          overButton = true;
          break;
        }
      }
    }
  } else if (view.screen === SCREENS.LOSS) {
    if (inRect(p, BUTTONS.tryAgain)) { view.hoverButton = 'tryAgain'; overButton = true; }
    else if (inRect(p, BUTTONS.returnTitle)) { view.hoverButton = 'returnTitle'; overButton = true; }
  }
  canvas.style.cursor = (overButton || overCard) ? 'pointer' : 'default';
}

function handleClick(e) {
  if (!canvas) return;
  ensureAudio();
  const p = pointerPosition(e);
  if (view.screen === SCREENS.TITLE) {
    if (inRect(p, BUTTONS.begin)) startGame(0);
  } else if (view.screen === SCREENS.TABLE) {
    if (inRect(p, BUTTONS.endTurn)) { endTurnAction(); return; }
    const idx = hitCard(p);
    if (idx >= 0) playCardAt(idx);
  } else if (view.screen === SCREENS.WIN) {
    if (inRect(p, BUTTONS.nextRival)) {
      nextRivalAction();
    } else {
      const boons = getBoons();
      for (let i = 0; i < boons.length && i < BOON_CARDS.length; i++) {
        if (inRect(p, BOON_CARDS[i])) {
          setActiveBoon(boons[i].id);
          try { playCombo(); } catch (e) { /* audio optional */ }
          break;
        }
      }
    }
  } else if (view.screen === SCREENS.LOSS) {
    if (inRect(p, BUTTONS.tryAgain)) tryAgainAction();
    else if (inRect(p, BUTTONS.returnTitle)) returnToTitleAction();
  }
}

function handleRightClick(e) {
  e.preventDefault();
  if (!canvas || view.screen !== SCREENS.TABLE) return;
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
  if (view.screen === SCREENS.TITLE) {
    if (key === 'Enter' || key === ' ') { ensureAudio(); e.preventDefault(); startGame(0); }
    return;
  }
  if (view.screen === SCREENS.TABLE) {
    ensureAudio();
    if (key === 'Enter' || key === ' ') { e.preventDefault(); endTurnAction(); }
    else if (key >= '1' && key <= '6') {
      const idx = parseInt(key, 10) - 1;
      const state = getState();
      if (state && idx < state.hand.length) playCardAt(idx);
    } else if (key === 'r' || key === 'R') {
      initGame(RIVALS[view.rivalIndex].seals);
      setScreen(SCREENS.TABLE);
    } else if (key === 'Escape') {
      returnToTitleAction();
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const state = getState();
      if (!state || !state.hand.length) return;
      const dir = key === 'ArrowRight' ? 1 : -1;
      view.selectedCardIndex = view.selectedCardIndex < 0
        ? (dir > 0 ? 0 : state.hand.length - 1)
        : (view.selectedCardIndex + dir + state.hand.length) % state.hand.length;
      e.preventDefault();
    }
  } else if (view.screen === SCREENS.WIN) {
    if (key === 'Enter' || key === ' ') { ensureAudio(); e.preventDefault(); nextRivalAction(); }
    else if (key >= '1' && key <= '3') {
      ensureAudio();
      const boons = getBoons();
      const boon = boons[parseInt(key, 10) - 1];
      if (boon) {
        setActiveBoon(boon.id);
        try { playCombo(); } catch (err) { /* audio optional */ }
      }
    } else if (key === 'Escape') returnToTitleAction();
  } else if (view.screen === SCREENS.LOSS) {
    if (key === 'Enter' || key === ' ') { ensureAudio(); e.preventDefault(); tryAgainAction(); }
    else if (key === 'Escape') returnToTitleAction();
  }
}
