// VESPER & SABLE - Deterministic Shot Scenes
// These scenes are reached via ?shot= in the URL.
// The autopilot plays deterministic rules forward to reach the target scene.

import { initGame, endTurn, playCard, getState } from './rules.js';

let shotScene = null;
let seed = 1;
let stepsElapsed = 0;
const MAX_STEPS = 1200; // ~20 seconds at 60fps

/**
 * Parse query string for shot and seed
 */
function parseQuery() {
  const urlParams = new URLSearchParams(window.location.search);
  shotScene = urlParams.get('shot') || 'title';
  seed = parseInt(urlParams.get('seed') || '1');
  // Re-seed random based on seed value
  Math.seedrandom(seed);
}

/**
 * Initialize random with seed
 */
function seededRandom() {
  return Math.random(); // Using Math.seedrandom after seeding
}

/**
 * Advance one full player+AI turn
 */
function advanceTurn() {
  if (!getState()) initGame(RIVALS[0].seals);
  
  // Play AI cards first (rival starts with wax = 3)
  // The AI has wax 3, and cards have costs 1-3
  // AI will play until it can't
  const rivalHand = getState().rivalHand;
  let wax = 3;
  
  for (let i = 0; i < rivalHand.length && wax > 0; i++) {
    const card = rivalHand[i];
    if (card.cost <= wax) {
      playCard(i, false);
      wax -= card.cost;
    }
  }
  
  // End the turn (deals damage, draws, refills)
  endTurn();
}

/**
 * Screenshot entry points
 */
export function titleShot() {
  parseQuery();
  initGame(RIVALS[0].seals);
  // We're already at title screen
  // Wait for user click to start, then check scene state
  // For deterministic shot, we just set up and return
  // The actual render happens in the game loop
  window.__shotReady = true;
  window.__shotScene = 'title';
}

export function playShot() {
  parseQuery();
  initGame(18); // default rival seals for mid-game
  
  // Play deterministic turns forward to reach mid-game state
  // With seed-based RNG, this will be deterministic
  let steps = 0;
  while (steps < 300) { // ~5 seconds of gameplay
    advanceTurn();
    steps++;
    const s = getState();
    if (s.gameOver) break;
  }
  
  window.__shotReady = true;
  window.__shotScene = 'play';
}

export function winShot() {
  parseQuery();
  initGame(18);
  
  // Play until player wins
  let steps = 0;
  while (steps < 500) {
    advanceTurn();
    steps++;
    if (getState().gameOver && getState().winner === 'player') break;
  }
  
  window.__shotReady = true;
  window.__shotScene = 'win';
}

export function lossShot() {
  parseQuery();
  initGame(18);
  
  // Play until player loses
  let steps = 0;
  while (steps < 500) {
    advanceTurn();
    steps++;
    if (getState().gameOver && getState().winner === 'rival') break;
  }
  
  window.__shotReady = true;
  window.__shotScene = 'loss';
}

// Initialize on load
parseQuery();