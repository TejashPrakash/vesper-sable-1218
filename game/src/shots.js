// VESPER & SABLE - Deterministic Shot Scenes
// These scenes are reached via ?shot= and ?seed= in the URL.
// The autopilot plays deterministic rules forward to reach each target scene.

import { initGame, playerEndTurn, playCard, getState, setRandom } from './rules.js';
import { RIVALS } from './config.js';
import { createRandom } from './random.js';

let shotScene = 'title';
let seed = 1;

function parseQuery() {
  const urlParams = new URLSearchParams(window.location.search);
  shotScene = urlParams.get('shot') || 'title';
  const parsed = parseInt(urlParams.get('seed') || '1', 10);
  seed = Number.isFinite(parsed) ? parsed : 1;
}

function seedGame(rivalSeals) {
  setRandom(createRandom(seed));
  initGame(rivalSeals);
}

// Play the lowest-id affordable card in hand.
function playLowestCostCard() {
  const state = getState();
  let bestIndex = -1;
  for (let i = 0; i < state.hand.length; i++) {
    const card = state.hand[i];
    if (card.cost > state.wax) continue;
    if (bestIndex === -1 || card.id < state.hand[bestIndex].id) bestIndex = i;
  }
  if (bestIndex === -1) return false;
  return playCard(bestIndex, true) !== null;
}

// Play the highest-power affordable card in hand.
function playStrongestCard() {
  const state = getState();
  let bestIndex = -1;
  let bestPower = -1;
  for (let i = 0; i < state.hand.length; i++) {
    const card = state.hand[i];
    if (card.cost > state.wax) continue;
    if (card.power > bestPower) {
      bestPower = card.power;
      bestIndex = i;
    }
  }
  if (bestIndex === -1) return false;
  return playCard(bestIndex, true) !== null;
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

  // Three turns of light play reach a mid-game table (seals 10 vs 13).
  for (let turn = 0; turn < 3 && !getState().gameOver; turn++) {
    playLowestCostCard();
    playerEndTurn();
  }
  // Leave one card on each dispatch line by starting the next turn.
  if (!getState().gameOver) playLowestCostCard();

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
