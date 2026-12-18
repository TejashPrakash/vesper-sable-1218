// VESPER & SABLE - constants: canvas, palette, sizes, timings, rivals
export const CANVAS = { width: 1280, height: 800 };
export const STEP = 1 / 60;

export const SEALS_START = 18;
export const HAND_SIZE = 5;
export const WAX_PER_TURN = 3;
export const DECK_SIZE = 24;

export const SUITS = {
  WAX: { name: 'WAX', color: '#c8372d', glow: '#e35a4d', emblem: 'seal' },
  INK: { name: 'INK', color: '#2a5db0', glow: '#4f8ce0', emblem: 'drop' },
  KEY: { name: 'KEY', color: '#c9971c', glow: '#e3b341', emblem: 'key' },
  THORN: { name: 'THORN', color: '#2f8f5b', glow: '#4db57a', emblem: 'thorn' }
};

export const PALETTE = {
  midnightDeep: '#070b18',
  midnight: '#0a1024',
  midnightLight: '#182244',
  lamp: '#ffb347',
  lampSoft: '#ffd27a',
  cream: '#f6eedb',
  ink: '#1b1b2b',
  rule: '#4a4a5a',
  gold: '#e3b341',
  goldLight: '#f6d77a',
  goldDark: '#b9861f',
  crimson: '#c8372d',
  blue: '#2a5db0',
  keyGold: '#c9971c',
  green: '#2f8f5b',
  violet: '#6d4aa8',
  violetDeep: '#4b2f7a',
  text: '#f6eedb',
  textDim: '#a9a396',
  backdrop: '#050812'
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
  cardHover: 0.1,
  raySpin: 0.05
};

export const CARD = {
  width: 150,
  height: 210,
  lineWidth: 132,
  lineHeight: 184,
  radius: 14,
  costRadius: 17,
  costSize: 26,
  suitSize: 24,
  emblemSize: 44,
  nameSize: 15,
  ruleSize: 11,
  powerSize: 38,
  backWidth: 84,
  backHeight: 118,
  fanSpacing: 128,
  hoverLift: 18
};

export const LAYOUT = {
  topBar: { y: 0, height: 84 },
  rivalHand: { y: 84, height: 66 },
  rivalLine: { y: 150, height: 156 },
  divider: { y: 306, height: 24 },
  playerLine: { y: 330, height: 156 },
  intent: { y: 486, height: 70 },
  hand: { y: 556, height: 244 },
  lineCard: { width: 108, height: 150 },
  handCard: { width: 150, height: 210 }
};

export const RIVALS = [
  { id: 0, name: 'Postmaster Wren', title: 'Novice Courier', seals: 14, difficulty: 'easy', color: '#7a5bb5' },
  { id: 1, name: 'Postmaster Crowe', title: 'Veteran Courier', seals: 18, difficulty: 'medium', color: '#6d4aa8' },
  { id: 2, name: 'Postmaster Sable', title: 'Master of the Night Post', seals: 22, difficulty: 'hard', color: '#52327f' }
];
