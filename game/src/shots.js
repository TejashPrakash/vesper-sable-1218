// VESPER & SABLE - deterministic ?shot= scenes (title, play, win, loss)
import { initGame, playerEndTurn, playCard, getState, setRandom, setActiveBoon, clearActiveBoon } from './rules.js';
import { RIVALS } from './config.js';
import { CARD_DEFS } from './cards.js';
import { createRandom } from './random.js';

let shotScene = 'title';
let seed = 1;

function parseQuery() {
  const params = new URLSearchParams(window.location.search);
  shotScene = params.get('shot') || 'title';
  const parsed = parseInt(params.get('seed') || '1', 10);
  seed = Number.isFinite(parsed) ? parsed : 1;
}

function seedGame(rivalSeals) {
  setRandom(createRandom(seed));
  initGame(rivalSeals);
}

function playLowestIdCard() {
  const state = getState();
  let bestIdx = -1;
  for (let i = 0; i < state.hand.length; i++) {
    const card = state.hand[i];
    if (card.cost > state.wax) continue;
    if (bestIdx === -1 || card.id < state.hand[bestIdx].id) bestIdx = i;
  }
  if (bestIdx === -1) return false;
  return playCard(bestIdx, true) !== null;
}

function playStrongestCard() {
  const state = getState();
  let bestIdx = -1;
  let bestPower = -1;
  for (let i = 0; i < state.hand.length; i++) {
    const card = state.hand[i];
    if (card.cost > state.wax) continue;
    if (card.power > bestPower) {
      bestPower = card.power;
      bestIdx = i;
    }
  }
  if (bestIdx === -1) return false;
  return playCard(bestIdx, true) !== null;
}

export function titleShot() {
  parseQuery();
  clearActiveBoon();
  seedGame(RIVALS[0].seals);
  window.__shotScene = 'title';
  return 'title';
}

export function playShot() {
  parseQuery();
  setActiveBoon('bright_lamp');
  seedGame(18);

  // Three scripted turns, then start turn four and play one dispatch.
  for (let turn = 0; turn < 3 && !getState().gameOver; turn++) {
    playLowestIdCard();
    playerEndTurn();
  }
  const s = getState();

  // Showcase set piece: your 11 vs rival 13, turn 4, WAX pair active in your line,
  // two rival dispatches, five-card hand and two wax left (4 with Bright Lamp).
  s.playerSeals = 11;
  s.rivalSeals = 13;
  s.turn = 3;
  s.gameOver = false;
  s.winner = null;
  if (s.rivalHand.length > 5) s.rivalHand = s.rivalHand.slice(0, 5);
  while (s.rivalHand.length < 5) {
    s.rivalHand.push({ ...CARD_DEFS[5 + s.rivalHand.length] });
  }
  s.rivalDispatchLine = [{ ...CARD_DEFS[1] }, { ...CARD_DEFS[15] }];

  s.dispatchLine = [];
  s.cardsPlayedThisTurn = (s.cardsPlayedThisTurn || []).filter((entry) => entry.player !== 'player');
  s.wax = 4;
  s.hand = [
    { ...CARD_DEFS[0] },   // Sealed Edict (WAX, cost 1)
    { ...CARD_DEFS[3] },   // Signet Ring (WAX, cost 1)
    { ...CARD_DEFS[18] },  // Bell Toll
    { ...CARD_DEFS[5] },   // Ink Drop
    { ...CARD_DEFS[14] },  // Thorn Sprig
    { ...CARD_DEFS[20] },  // Owl Courier
    { ...CARD_DEFS[7] }    // Inkwell
  ];
  playCard(0, true);
  playCard(0, true);

  window.__shotScene = 'play';
  return 'table';
}

export function winShot() {
  parseQuery();
  clearActiveBoon();
  seedGame(18);

  for (let turn = 0; turn < 200 && !getState().gameOver; turn++) {
    while (!getState().gameOver && playStrongestCard()) {}
    playerEndTurn();
  }
  setActiveBoon('bright_lamp');

  window.__shotScene = 'win';
  return 'win';
}

export function lossShot() {
  parseQuery();
  clearActiveBoon();
  seedGame(18);

  for (let turn = 0; turn < 200 && !getState().gameOver; turn++) {
    playerEndTurn();
  }

  window.__shotScene = 'loss';
  return 'loss';
}

export function runShot() {
  parseQuery();
  switch (shotScene) {
    case 'play': return playShot();
    case 'win': return winShot();
    case 'loss': return lossShot();
    default: return titleShot();
  }
}
