// VESPER & SABLE - Game Configuration
export const CANVAS = { width: 1280, height: 800 };
export const STEP = 1 / 60;

export const SEALS_START = 18;
export const HAND_SIZE = 5;
export const WAX_PER_TURN = 3;
export const DECK_SIZE = 24;

export const SUITS = {
  WAX: { name: 'WAX', color: '#c41e3a', glow: '#ff4455', emblem: 'seal' },
  INK: { name: 'INK', color: '#1a3a6e', glow: '#3377cc', emblem: 'drop' },
  KEY: { name: 'KEY', color: '#c9a83c', glow: '#e8d44f', emblem: 'key' },
  THORN: { name: 'THORN', color: '#2d6b2d', glow: '#4aad4a', emblem: 'thorn' }
};

export const PALETTE = {
  midnight: '#0a0e1a',
  midnightDeep: '#060810',
  desk: '#1a1210',
  deskLight: '#2a1a15',
  lamp: '#ffd47a',
  lampGlow: '#ffb840',
  gold: '#d4a828',
  goldBright: '#f0c840',
  crimson: '#c41e3a',
  violet: '#5a2d7a',
  teal: '#1a7a7a',
  green: '#2d6b2d',
  parchment: '#e8dcc8',
  parchmentDark: '#c8b898',
  wax: '#c41e3a',
  ink: '#1a3a6e',
  text: '#f5efe8',
  textDim: '#a89888',
  sealGold: '#e8c840',
  damage: '#ff4444',
  heal: '#44ff88',
  combo: '#ffcc00'
};

export const FONT_FAMILY = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const TIMINGS = {
  deal: 0.15,
  flip: 0.25,
  slide: 0.3,
  pop: 0.5,
  shake: 0.4,
  comboBanner: 1.5,
  dustSpawn: 0.3,
  cardHover: 0.1
};

export const CARD = {
  width: 140,
  height: 200,
  cornerRadius: 8,
  fanOverlap: 40,
  costSize: 36,
  powerSize: 40,
  nameSize: 16,
  ruleSize: 13,
  suitSize: 32
};

export const LAYOUT = {
  rivalNameY: 40,
  rivalSealsY: 80,
  rivalHandY: 120,
  rivalDispatchY: 180,
  centerY: 400,
  playerDispatchY: 460,
  playerSealsY: 580,
  playerWaxY: 620,
  playerHandY: 660,
  endTurnBtnY: 720,
  deckDiscardY: 740
};

export const RIVALS = [
  { id: 0, name: 'Postmaster Wren', title: 'Novice Courier', seals: 14, difficulty: 'easy', color: '#6b5b8a' },
  { id: 1, name: 'Postmaster Crowe', title: 'Veteran Courier', seals: 18, difficulty: 'medium', color: '#5a2d7a' },
  { id: 2, name: 'Postmaster Sable', title: 'Master of the Night Post', seals: 22, difficulty: 'hard', color: '#3a1a5a' }
];