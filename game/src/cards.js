// VESPER & SABLE - Card Definitions
import { SUITS } from './config.js';

export const CARD_DEFS = [
  // WAX suit (crimson, force) - 5 cards
  { id: 0, name: 'Sealed Edict', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' },
  { id: 1, name: 'Wax Crown', suit: 'WAX', cost: 2, power: 3, rule: 'Force.', motif: 'crown' },
  { id: 2, name: 'Crimson Decree', suit: 'WAX', cost: 3, power: 5, rule: 'Force.', motif: 'scroll' },
  { id: 3, name: 'Signet Ring', suit: 'WAX', cost: 1, power: 1, rule: 'Force. Draw 1 if pair.', motif: 'ring' },
  { id: 4, name: 'Royal Mandate', suit: 'WAX', cost: 2, power: 2, rule: 'Force. +1 wax next turn if pair.', motif: 'scepter' },

  // INK suit (deep blue, draw) - 5 cards
  { id: 5, name: 'Ink Drop', suit: 'INK', cost: 1, power: 1, rule: 'Draw.', motif: 'drop' },
  { id: 6, name: 'Midnight Quill', suit: 'INK', cost: 2, power: 2, rule: 'Draw.', motif: 'quill' },
  { id: 7, name: 'Inkwell', suit: 'INK', cost: 1, power: 0, rule: 'Draw. Pair draws 2.', motif: 'inkwell' },
  { id: 8, name: 'Scribe\'s Ledger', suit: 'INK', cost: 3, power: 3, rule: 'Draw.', motif: 'book' },
  { id: 9, name: 'Nib & Stem', suit: 'INK', cost: 2, power: 1, rule: 'Draw. Pair: +1 card.', motif: 'nib' },

  // KEY suit (gold, tempo) - 4 cards
  { id: 10, name: 'Keyhole', suit: 'KEY', cost: 1, power: 1, rule: 'Tempo.', motif: 'keyhole' },
  { id: 11, name: 'Pocket Watch', suit: 'KEY', cost: 2, power: 2, rule: 'Tempo.', motif: 'watch' },
  { id: 12, name: 'Master Key', suit: 'KEY', cost: 3, power: 4, rule: 'Tempo. Pair: +2 wax next turn.', motif: 'key' },
  { id: 13, name: 'Ferry Token', suit: 'KEY', cost: 1, power: 1, rule: 'Tempo. Pair: +1 wax next turn.', motif: 'ferry' },

  // THORN suit (green, guard) - 4 cards
  { id: 14, name: 'Thorn Sprig', suit: 'THORN', cost: 1, power: 1, rule: 'Guard.', motif: 'sprig' },
  { id: 15, name: 'Rose & Thorn', suit: 'THORN', cost: 2, power: 2, rule: 'Guard.', motif: 'rose' },
  { id: 16, name: 'Warded Envelope', suit: 'THORN', cost: 2, power: 1, rule: 'Guard. Pair: +1 life.', motif: 'shield' },
  { id: 17, name: 'Moth & Moon', suit: 'THORN', cost: 3, power: 3, rule: 'Guard.', motif: 'moth' },

  // Additional mixed cards
  { id: 18, name: 'Bell Toll', suit: 'WAX', cost: 2, power: 2, rule: 'Force. Rival loses 1 wax.', motif: 'bell' },
  { id: 19, name: 'Map Fragment', suit: 'INK', cost: 2, power: 2, rule: 'Draw. Look at top 2.', motif: 'map' },
  { id: 20, name: 'Owl Courier', suit: 'KEY', cost: 2, power: 2, rule: 'Tempo. Draw 1 on play.', motif: 'owl' },
  { id: 21, name: 'Ribbon Seal', suit: 'THORN', cost: 1, power: 1, rule: 'Guard. Pair: +1 life.', motif: 'ribbon' }
];

export const DECK_LIST = [
  0, 1, 2, 3, 4,   // WAX x5
  5, 6, 7, 8, 9,   // INK x5
  10, 11, 12, 13,  // KEY x4
  14, 15, 16, 17,  // THORN x4
  18, 19, 20, 21   // Mixed x4
];

export function createDeck(random) {
  const deck = [...DECK_LIST];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function getCard(id) {
  return CARD_DEFS[id];
}

export function getSuitInfo(suit) {
  return SUITS[suit];
}