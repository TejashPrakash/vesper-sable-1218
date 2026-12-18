import { ok, strictEqual } from 'node:assert';
import {
  initGame,
  playCard,
  endTurn,
  playerEndTurn,
  checkGameOver,
  drawCard,
  getCombos,
  getState,
  BOONS,
  getBoons,
  getActiveBoon,
  setActiveBoon,
  clearActiveBoon
} from '../game/src/rules.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL: ${name} - ${e.message}`);
  }
}

function assertEqual(actual, expected, msg) {
  strictEqual(actual, expected, msg);
}
function assertOk(condition, msg) {
  if (!condition) throw new Error(msg || 'assertion failed');
}
function assertTrue(v, m) { ok(v, m); }
function assertFalse(v, m) { ok(!v, m); }

// Helper: put known cards into player hand
function putCardsInHand(cards) {
  initGame(18);
  const s = getState();
  s.hand = [];
  for (const c of cards) {
    s.hand.push({ ...c });
  }
  s.wax = 3;
  return s;
}

// Helper: add a card to hand
function addCardToHand(cardDef) {
  if (!getState()) initGame(18);
  getState().hand.push({ ...cardDef });
}

test('initGame sets starting seals and hand', () => {
  initGame(18);
  const s = getState();
  assertEqual(s.playerSeals, 18);
  assertEqual(s.rivalSeals, 18);
  assertEqual(s.hand.length, 5);
  assertEqual(s.rivalHand.length, 5);
  assertEqual(s.wax, 3);
  assertEqual(s.dispatchLine.length, 0);
  assertFalse(s.gameOver);
});

test('playCard removes from hand and adds to dispatch line', () => {
  putCardsInHand([
    { id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' }
  ]);
  const handSizeBefore = getState().hand.length;
  const card = playCard(0);
  assertTrue(card !== null);
  assertEqual(getState().hand.length, handSizeBefore - 1);
  assertEqual(getState().dispatchLine.length, 1);
  assertEqual(getState().wax, 3 - card.cost);
});

test('playCard rejects unaffordable card', () => {
  putCardsInHand([
    { id: 0, name: 'Test', suit: 'WAX', cost: 5, power: 5, rule: 'Force.', motif: 'seal' }
  ]);
  const s = getState();
  const handLen = s.hand.length;
  const card = playCard(0);
  assertTrue(card === null);
  assertEqual(s.hand.length, handLen);
  assertEqual(s.dispatchLine.length, 0);
});

test('endTurn deals damage and clears lines', () => {
  putCardsInHand([
    { id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 3, rule: 'Force.', motif: 'seal' }
  ]);
  const s = getState();
  playCard(0);
  const rivalSealsBefore = s.rivalSeals;
  endTurn();
  assertEqual(s.dispatchLine.length, 0);
  assertEqual(s.rivalSeals, rivalSealsBefore - 3);
  assertEqual(s.wax, 3);
});

test('win condition when rival seals reach 0', () => {
  putCardsInHand([
    { id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 5, rule: 'Force.', motif: 'seal' }
  ]);
  const s = getState();
  s.rivalSeals = 1;
  playCard(0);
  endTurn();
  assertTrue(s.gameOver);
  assertEqual(s.winner, 'player');
});

test('loss condition when player seals reach 0', () => {
  initGame(18);
  const s = getState();
  s.playerSeals = 0;
  checkGameOver();
  assertTrue(s.gameOver);
  assertEqual(s.winner, 'rival');
});

test('WAX pair gives +2 power to dispatch line', () => {
  putCardsInHand([
    { id: 0, name: 'WAX1', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' },
    { id: 1, name: 'WAX2', suit: 'WAX', cost: 1, power: 3, rule: 'Force.', motif: 'seal' }
  ]);
  const s = getState();
  s.wax = 4;
  
  playCard(0);   // first WAX
  playCard(0);   // second WAX (hand now has 1 card at index 0)
  const s2 = getState();
  assertEqual(s2.dispatchLine.length, 2);
  // Both WAX cards should have +2 power bonus
  for (const card of s2.dispatchLine) {
    if (card.suit === 'WAX') {
      ok(card.power >= 4, `WAX card has power ${card.power} (expected >= 4 with +2 bonus)`);
    }
  }
});

test('INK pair draws a card', () => {
  putCardsInHand([
    { id: 5, name: 'INK1', suit: 'INK', cost: 1, power: 1, rule: 'Draw.', motif: 'drop' },
    { id: 6, name: 'INK2', suit: 'INK', cost: 1, power: 2, rule: 'Draw.', motif: 'quill' }
  ]);
  const s = getState();
  s.wax = 2;
  
  playCard(0);   // first INK
  playCard(0);   // second INK
  
  const s2 = getState();
  ok(s2.hand.length >= 1, `drew card from INK pair, hand now has ${s2.hand.length} cards`);
});

test('THORN pair gives +1 life', () => {
  putCardsInHand([
    { id: 14, name: 'THORN1', suit: 'THORN', cost: 1, power: 1, rule: 'Guard.', motif: 'sprig' },
    { id: 15, name: 'THORN2', suit: 'THORN', cost: 1, power: 2, rule: 'Guard.', motif: 'rose' }
  ]);
  const s = getState();
  s.wax = 2;
  
  playCard(0); // first THORN
  playCard(0); // second THORN
  
  const s2 = getState();
  ok(s2.playerSeals === 19, `gained +1 life from THORN pair, seals now ${s2.playerSeals}`);
});

test('getCombos lists active suit pairs and their bonuses', () => {
  putCardsInHand([
    { id: 0, name: 'WAX1', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' },
    { id: 3, name: 'WAX2', suit: 'WAX', cost: 2, power: 1, rule: 'Force.', motif: 'ring' },
    { id: 5, name: 'INK1', suit: 'INK', cost: 3, power: 1, rule: 'Draw.', motif: 'drop' },
    { id: 6, name: 'INK2', suit: 'INK', cost: 4, power: 2, rule: 'Draw.', motif: 'quill' }
  ]);
  const s = getState();
  s.wax = 10;
  playCard(0);
  assertEqual(getCombos(s).length, 0, 'single card is not a combo');
  playCard(0);
  playCard(0);
  playCard(0);
  const combos = getCombos(s);
  assertEqual(combos.length, 2);
  assertEqual(combos.find((c) => c.suit === 'WAX').label, 'WAX PAIR +2 POWER');
  assertEqual(combos.find((c) => c.suit === 'INK').label, 'INK PAIR DRAW 1');
});

test('getCombos reports a suit pair once even with a third card', () => {
  putCardsInHand([
    { id: 0, name: 'WAX1', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' },
    { id: 1, name: 'WAX2', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'crown' },
    { id: 2, name: 'WAX3', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'scroll' }
  ]);
  const s = getState();
  s.wax = 4;
  playCard(0);
  playCard(0);
  playCard(0);
  const waxCombos = getCombos(s).filter((c) => c.suit === 'WAX');
  assertEqual(waxCombos.length, 1);
  assertEqual(waxCombos[0].bonus, '+2 POWER');
  assertEqual(getCombos(s, 'rival').length, 0);
});

test('matched cost gives +1 power once for two equal-cost cards', () => {
  putCardsInHand([
    { id: 0, name: 'WAX1', suit: 'WAX', cost: 2, power: 2, rule: 'Force.', motif: 'seal' },
    { id: 5, name: 'INK1', suit: 'INK', cost: 2, power: 1, rule: 'Draw.', motif: 'drop' }
  ]);
  const s = getState();
  s.wax = 4;
  playCard(0);
  playCard(0);
  const matched = getCombos(s).filter((c) => c.kind === 'matched');
  assertEqual(matched.length, 1);
  assertEqual(matched[0].bonus, '+1 POWER');
  assertEqual(matched[0].label, 'MATCHED COST +1 POWER');
  const sealsBefore = s.rivalSeals;
  endTurn();
  assertEqual(s.rivalSeals, sealsBefore - 4); // 2 + 1 power + 1 matched-cost bonus
});

test('matched cost does not stack with three equal-cost cards', () => {
  putCardsInHand([
    { id: 0, name: 'WAX1', suit: 'WAX', cost: 1, power: 1, rule: 'Force.', motif: 'seal' },
    { id: 5, name: 'INK1', suit: 'INK', cost: 1, power: 1, rule: 'Draw.', motif: 'drop' },
    { id: 10, name: 'KEY1', suit: 'KEY', cost: 1, power: 1, rule: 'Tempo.', motif: 'keyhole' }
  ]);
  const s = getState();
  s.wax = 4;
  playCard(0);
  playCard(0);
  playCard(0);
  const matched = getCombos(s).filter((c) => c.kind === 'matched');
  assertEqual(matched.length, 1);
  assertEqual(matched[0].bonus, '+1 POWER');
  assertEqual(getCombos(s).length, 1, 'no suit pairs active');
  const sealsBefore = s.rivalSeals;
  endTurn();
  assertEqual(s.rivalSeals, sealsBefore - 4); // 3 power + 1 once, not +2
});

test('deck shuffle when empty', () => {
  initGame(18);
  const s = getState();
  s.deck = [];
  s.discard = [{ id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 2 }];
  const card = drawCard(true);
  ok(card !== null);
  assertEqual(s.deck.length, 0);
  assertEqual(s.discard.length, 0);
});

test('refills wax at end turn', () => {
  putCardsInHand([
    { id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' }
  ]);
  const s = getState();
  s.wax = 1;
  playCard(0); // wax goes from 1 to 0
  endTurn();
  assertEqual(s.wax, 3); // refilled to 3
});

test('endTurn draws 1 card each player', () => {
  putCardsInHand([
    { id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 2, rule: 'Force.', motif: 'seal' }
  ]);
  const s = getState();
  s.hand = []; // empty hand
  s.rivalHand = []; // empty rival hand
  playCard(0); // playCard(0) on empty hand returns null
  endTurn(); // draws 1 card each player
  ok(s.hand.length === 1, `player drew card, hand now has ${s.hand.length}`);
  ok(s.rivalHand.length === 1, `rival drew card, hand now has ${s.rivalHand.length}`);
});

test('IRON SEAL boon grants +2 starting seals on fresh duel', () => {
  clearActiveBoon();
  assertEqual(BOONS.length, 3);
  assertEqual(getBoons().length, 3);
  setActiveBoon('iron_seal');
  assertEqual(getActiveBoon().name, 'IRON SEAL');
  initGame(18);
  const s = getState();
  assertEqual(s.playerSeals, 20);
  assertEqual(s.wax, 3);
  assertEqual(s.hand.length, 5);
  clearActiveBoon();
});

test('BRIGHT LAMP boon grants +1 wax at duel start and each turn', () => {
  clearActiveBoon();
  setActiveBoon('bright_lamp');
  assertEqual(getActiveBoon().name, 'BRIGHT LAMP');
  initGame(18);
  const s = getState();
  assertEqual(s.wax, 4);
  assertEqual(s.playerSeals, 18);
  assertEqual(s.hand.length, 5);
  s.wax = 0;
  playerEndTurn();
  assertFalse(s.gameOver);
  assertEqual(s.wax, 4);
  clearActiveBoon();
});

test('DEEP SATCHEL boon draws 1 extra opening card and boons do not stack', () => {
  clearActiveBoon();
  setActiveBoon('iron_seal');
  setActiveBoon('deep_satchel');
  assertEqual(getActiveBoon().id, 'deep_satchel');
  initGame(18);
  const s = getState();
  assertEqual(s.hand.length, 6);
  assertEqual(s.rivalHand.length, 5);
  assertEqual(s.playerSeals, 18);
  assertEqual(s.wax, 3);
  clearActiveBoon();
  initGame(18);
  assertEqual(getState().hand.length, 5);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);