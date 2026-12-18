// VESPER & SABLE - deterministic ?shot= scenes (title, play, win, loss)
import { initGame, playerEndTurn, playCard, getState, setRandom } from './rules.js';
import { RIVALS } from './config.js';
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
  seedGame(RIVALS[0].seals);
  window.__shotScene = 'title';
  return 'title';
}

export function playShot() {
  parseQuery();
  seedGame(18);

  // Three scripted turns, then start turn four and play one dispatch.
  for (let turn = 0; turn < 3 && !getState().gameOver; turn++) {
    playLowestIdCard();
    playerEndTurn();
  }
  const state = getState();
  if (!state.gameOver) playLowestIdCard();
  const s = getState();

  // Showcase set piece: your 11 vs rival 13, turn 4, one card each line, four-card hand.
  s.playerSeals = 11;
  s.rivalSeals = 13;
  s.turn = 3;
  s.gameOver = false;
  s.winner = null;
  if (s.rivalHand.length > 5) s.rivalHand = s.rivalHand.slice(0, 5);
  if (s.rivalDispatchLine.length > 2) s.rivalDispatchLine = s.rivalDispatchLine.slice(0, 2);
  if (s.dispatchLine.length > 1) s.dispatchLine = s.dispatchLine.slice(0, 1);

  window.__shotScene = 'play';
  return 'table';
}

export function winShot() {
  parseQuery();
  seedGame(18);

  for (let turn = 0; turn < 200 && !getState().gameOver; turn++) {
    while (!getState().gameOver && playStrongestCard()) {}
    playerEndTurn();
  }

  window.__shotScene = 'win';
  return 'win';
}

export function lossShot() {
  parseQuery();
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
