import { ok, strictEqual } from 'node:assert';
import { initGame, playCard, endTurn, checkGameOver, drawCard, getState } from '../game/src/rules.js';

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
function assertTrue(v, m) { ok(v, m); }
function assertFalse(v, m) { ok(!v, m); }

// Each test calls initGame() to start fresh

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
  initGame(18);
  const handSizeBefore = getState().hand.length;
  const card = playCard(0);
  assertTrue(card !== null);
  assertEqual(getState().hand.length, handSizeBefore - 1);
  assertEqual(getState().dispatchLine.length, 1);
  assertEqual(getState().wax, 3 - card.cost);
});

test('playCard rejects unaffordable card', () => {
  initGame(18);
  getState().wax = 0;
  const handLen = getState().hand.length;
  const card = playCard(0);
  assertTrue(card === null);
  assertEqual(getState().hand.length, handLen);
  assertEqual(getState().dispatchLine.length, 0);
});

test('endTurn deals damage and clears lines', () => {
  initGame(18);
  playCard(0);
  const playerPower = getState().dispatchLine.reduce((t, c) => t + c.power, 0);
  const rivalSealsBefore = getState().rivalSeals;
  endTurn();
  assertEqual(getState().dispatchLine.length, 0);
  assertEqual(getState().rivalSeals, rivalSealsBefore - playerPower);
  assertEqual(getState().wax, 3);
});

test('win condition when rival seals reach 0', () => {
  initGame(1);
  playCard(0);
  endTurn();
  assertTrue(getState().gameOver);
  assertEqual(getState().winner, 'player');
});

test('loss condition when player seals reach 0', () => {
  initGame(18);
  getState().playerSeals = 0;
  checkGameOver();
  assertTrue(getState().gameOver);
  assertEqual(getState().winner, 'rival');
});

test('WAX pair gives +2 power to dispatch line', () => {
  initGame(18);
  getState().wax = 4;
  playCard(0);
  const s = getState();
  let waxIdx = -1;
  for (let i = 0; i < s.hand.length; i++) {
    if (s.hand[i].suit === 'WAX') { waxIdx = i; break; }
  }
  assertTrue(waxIdx >= 0, 'found second WAX card');
  playCard(waxIdx);
  const s2 = getState();
  assertTrue(s2.dispatchLine.length >= 2);
  for (const card of s2.dispatchLine) {
    if (card.suit === 'WAX') {
      assertTrue(card.power >= 2);
    }
  }
});

test('deck shuffle when empty', () => {
  initGame(18);
  getState().deck = [];
  getState().discard = [{ id: 0, name: 'Test', suit: 'WAX', cost: 1, power: 2 }];
  const card = drawCard(true);
  assertTrue(card !== null);
  assertEqual(getState().deck.length, 0);
  assertEqual(getState().discard.length, 0);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);