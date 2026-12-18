// VESPER & SABLE - shared UI view state, screen names and button rectangles
export const SCREENS = { TITLE: 'title', TABLE: 'table', WIN: 'win', LOSS: 'loss' };

export const BUTTONS = {
  begin: { x: 450, y: 562, w: 380, h: 64 },
  endTurn: { x: 1000, y: 720, w: 250, h: 56 },
  nextRival: { x: 110, y: 568, w: 440, h: 62 },
  tryAgain: { x: 366, y: 600, w: 260, h: 56 },
  returnTitle: { x: 654, y: 600, w: 260, h: 56 }
};

export const BOON_CARDS = [0, 1, 2].map((i) => ({
  x: 678,
  y: 212 + i * 154,
  w: 504,
  h: 136
}));

export const view = {
  screen: SCREENS.TITLE,
  hoverCardIndex: -1,
  selectedCardIndex: -1,
  hoverButton: null,
  slideAnim: null,
  popups: [],
  shakeState: null,
  dust: null,
  confetti: null,
  rivalIndex: 0,
  started: 0
};
