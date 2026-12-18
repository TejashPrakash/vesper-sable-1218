// VESPER & SABLE - Pure Game State Rules
import { CARD_DEFS, createDeck } from './cards.js';
import { WAX_PER_TURN, HAND_SIZE } from './config.js';

let gameState = null;
let random = Math.random;
let activeBoonId = null;

export const BOONS = [
  {
    id: 'iron_seal',
    name: 'IRON SEAL',
    description: '+2 starting seals',
    glyph: 'iron_seal'
  },
  {
    id: 'bright_lamp',
    name: 'BRIGHT LAMP',
    description: '+1 wax at the start of each turn',
    glyph: 'bright_lamp'
  },
  {
    id: 'deep_satchel',
    name: 'DEEP SATCHEL',
    description: 'Draw 1 extra card at the start of the duel',
    glyph: 'deep_satchel'
  }
];

export function getBoons() {
  return BOONS;
}

export function getActiveBoon() {
  if (!activeBoonId) return null;
  return BOONS.find((boon) => boon.id === activeBoonId) || null;
}

export function setActiveBoon(boonOrId) {
  if (!boonOrId) {
    activeBoonId = null;
    return null;
  }
  const key = typeof boonOrId === 'string' ? boonOrId.trim().toLowerCase() : String(boonOrId.id || '').toLowerCase();
  const found = BOONS.find((boon) => boon.id === key || boon.name.toLowerCase() === key);
  if (!found) return null;
  activeBoonId = found.id;
  return found;
}

export function clearActiveBoon() {
  activeBoonId = null;
}

export function setRandom(fn) {
  random = typeof fn === 'function' ? fn : Math.random;
}

// Create a fresh game state
export function initGame(rivalSeals = 18) {
  const deck = createDeck(random);
  const boon = getActiveBoon();
  const startSeals = 18 + (boon && boon.id === 'iron_seal' ? 2 : 0);
  const startWax = WAX_PER_TURN + (boon && boon.id === 'bright_lamp' ? 1 : 0);
  gameState = {
    playerSeals: startSeals,
    rivalSeals,
    wax: startWax,
    boon: boon ? { ...boon } : null,
    hand: [],
    rivalHand: [],
    dispatchLine: [],
    rivalDispatchLine: [],
    discard: [],
    rivalDiscard: [],
    deck,
    rivalDeck: [],
    turn: 0,
    cardsPlayedThisTurn: [],
    gameOver: false,
    winner: null,
    rivalIntent: '',
    _nextWaxBonus: 0,
    _rivalWaxBonus: 0,
  };
  dealHands();
  gameState.rivalDeck = [...deck];
  return gameState;
}

// Deal starting hands to both players
export function dealHands() {
  if (!gameState) initGame();

  const extraCard = gameState.boon && gameState.boon.id === 'deep_satchel' ? 1 : 0;
  const playerHandSize = HAND_SIZE + extraCard;

  gameState.hand = [];
  for (let i = 0; i < playerHandSize && gameState.deck.length > 0; i++) {
    gameState.hand.push({ ...getCard(gameState.deck.pop()) });
  }

  gameState.rivalHand = [];
  for (let i = 0; i < HAND_SIZE && gameState.deck.length > 0; i++) {
    gameState.rivalHand.push({ ...getCard(gameState.deck.pop()) });
  }
}

// Get card definition by id
function getCard(id) {
  return CARD_DEFS[id];
}

// Play a card from hand. isPlayer toggles player vs rival.
// Returns the played card object or null if cannot play.
export function playCard(cardIndex, isPlayer = true) {
  if (!gameState) return null;

  const hand = isPlayer ? gameState.hand : gameState.rivalHand;
  if (cardIndex < 0 || cardIndex >= hand.length) return null;

  const card = hand[cardIndex];
  if (card.cost > gameState.wax) return null;

  // Pay wax cost
  gameState.wax -= card.cost;

  // Remove from hand
  hand.splice(cardIndex, 1);

  // Add to dispatch line
  const line = isPlayer ? gameState.dispatchLine : gameState.rivalDispatchLine;
  line.push({ ...card });

  // Track for suit pair bonus
  gameState.cardsPlayedThisTurn.push({ suit: card.suit, player: isPlayer ? 'player' : 'rival' });

  // Check for suit pair bonus
  checkSuitPair(isPlayer);

  return card;
}

// Check suit pair bonus when second card of same suit played this turn
function checkSuitPair(isPlayer) {
  const line = isPlayer ? gameState.dispatchLine : gameState.rivalDispatchLine;
  const suitCounts = {};
  const who = isPlayer ? 'player' : 'rival';
  for (const entry of gameState.cardsPlayedThisTurn) {
    if (entry.player === who) {
      suitCounts[entry.suit] = (suitCounts[entry.suit] || 0) + 1;
    }
  }

  // Apply bonus for each suit that has exactly reached 2
  for (const [suit, count] of Object.entries(suitCounts)) {
    if (count === 2) {
      applySuitBonus(suit, isPlayer);
    }
  }
}

// Apply suit pair bonus
function applySuitBonus(suit, isPlayer) {
  const line = isPlayer ? gameState.dispatchLine : gameState.rivalDispatchLine;

  if (suit === 'WAX') {
    for (const card of line) card.power += 2;
  } else if (suit === 'INK') {
    drawCard(isPlayer);
  } else if (suit === 'KEY') {
    if (isPlayer) gameState._nextWaxBonus = (gameState._nextWaxBonus || 0) + 1;
    else gameState._rivalWaxBonus = (gameState._rivalWaxBonus || 0) + 1;
  } else if (suit === 'THORN') {
    if (isPlayer) gameState.playerSeals += 1;
    else gameState.rivalSeals += 1;
  }
}

// Draw a card into hand, shuffling discard back if deck empty
export function drawCard(isPlayer = true) {
  if (!gameState) return null;

  const deck = isPlayer ? gameState.deck : gameState.rivalDeck;
  const hand = isPlayer ? gameState.hand : gameState.rivalHand;
  const discard = isPlayer ? gameState.discard : gameState.rivalDiscard;

  if (deck.length === 0 && discard.length > 0) {
    deck.push(...discard);
    discard.length = 0;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  if (deck.length > 0) {
    const top = deck.pop();
    const card = typeof top === 'number' ? { ...getCard(top) } : { ...top };
    hand.push(card);
    return card;
  }
  return null;
}

// End turn: resolve combat, draw, refill wax
export function endTurn() {
  if (!gameState) return;

  const playerPower = linePower(gameState, 'player');
  const rivalPower = linePower(gameState, 'rival');

  gameState.rivalSeals -= playerPower;
  gameState.playerSeals -= rivalPower;

  const rivalWax = gameState._rivalWaxBonus || 0;
  gameState._rivalWaxBonus = 0;

  gameState.dispatchLine = [];
  gameState.rivalDispatchLine = [];
  gameState.cardsPlayedThisTurn = [];
  delete gameState._keyPairThisTurn;

  drawCard(true);
  drawCard(false);

  gameState.wax = WAX_PER_TURN + rivalWax;

  gameState.turn += 1;

  checkGameOver();
}

// Check win/loss conditions
export function checkGameOver() {
  if (!gameState) return;
  if (gameState.playerSeals <= 0 && gameState.rivalSeals <= 0) {
    gameState.gameOver = true;
    gameState.winner = 'draw';
  } else if (gameState.rivalSeals <= 0) {
    gameState.gameOver = true;
    gameState.winner = 'player';
  } else if (gameState.playerSeals <= 0) {
    gameState.gameOver = true;
    gameState.winner = 'rival';
  }
}

// Resolve a player's end-turn manually
export function playerEndTurn() {
  if (!gameState) return;
  if (gameState.gameOver) return;

  endTurn();

  if (!gameState.gameOver) {
    takeRivalTurn();
  }
}

// Rival AI turn
export function takeRivalTurn() {
  if (!gameState || gameState.gameOver) return;

  const hand = gameState.rivalHand;

  while (gameState.wax > 0 && hand.length > 0 && !gameState.gameOver) {
    let bestIdx = -1;
    let bestRatio = -1;

    for (let i = 0; i < hand.length; i++) {
      if (hand[i].cost <= gameState.wax) {
        const ratio = hand[i].power / hand[i].cost;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestIdx = i;
        }
      }
    }

    if (bestIdx === -1) break;

    const card = playCard(bestIdx, false);
    if (!card) break;
  }

  drawCard(false);
  checkGameOver();

  if (!gameState.gameOver) {
    const playerWax = gameState._nextWaxBonus || 0;
    const boonWax = gameState.boon && gameState.boon.id === 'bright_lamp' ? 1 : 0;
    gameState._nextWaxBonus = 0;
    gameState.wax = WAX_PER_TURN + playerWax + boonWax;
    gameState.rivalIntent = '';
  }
}

const COMBO_BONUSES = {
  WAX: '+2 POWER',
  INK: 'DRAW 1',
  KEY: '+1 WAX NEXT TURN',
  THORN: '+1 SEAL'
};

// Active combos for one side's dispatch line this turn: suit pairs plus one matched-cost bonus
export function getCombos(state = gameState, player = 'player') {
  if (!state) return [];
  const line = player === 'rival' ? state.rivalDispatchLine : state.dispatchLine;
  if (!Array.isArray(line)) return [];
  const suitCounts = {};
  const costCounts = {};
  for (const card of line) {
    if (!card) continue;
    if (card.suit) suitCounts[card.suit] = (suitCounts[card.suit] || 0) + 1;
    if (typeof card.cost === 'number') costCounts[card.cost] = (costCounts[card.cost] || 0) + 1;
  }
  const combos = Object.keys(COMBO_BONUSES)
    .filter((suit) => (suitCounts[suit] || 0) >= 2)
    .map((suit) => {
      const bonus = COMBO_BONUSES[suit];
      return { suit, name: `${suit} PAIR`, bonus, label: `${suit} PAIR ${bonus}` };
    });
  const matchedCost = Object.keys(costCounts).find((cost) => costCounts[cost] >= 2);
  if (matchedCost !== undefined) {
    combos.push({
      kind: 'matched',
      name: 'MATCHED COST',
      cost: Number(matchedCost),
      bonus: '+1 POWER',
      tag: 'MATCHED COST +1',
      label: 'MATCHED COST +1 POWER'
    });
  }
  return combos;
}

// Power a dispatch line delivers this turn, including the matched-cost bonus
export function linePower(state = gameState, player = 'player') {
  if (!state) return 0;
  const line = player === 'rival' ? state.rivalDispatchLine : state.dispatchLine;
  if (!Array.isArray(line)) return 0;
  const base = line.reduce((total, card) => total + (card.power || 0), 0);
  return base + (getCombos(state, player).some((combo) => combo.kind === 'matched') ? 1 : 0);
}

// Expose internal state
export function getState() {
  return gameState;
}

export function resetGameState() {
  gameState = null;
}