// VESPER & SABLE - hand and dispatch line layout geometry
import { CARD, LAYOUT } from '../config.js';

export function handLayout(count) {
  const w = CARD.width;
  const h = CARD.height;
  const n = Math.max(0, count);
  const spacing = n > 1 ? Math.min(CARD.fanSpacing, 620 / (n - 1)) : 0;
  const total = w + spacing * Math.max(0, n - 1);
  const startX = 600 - total / 2;
  const y = LAYOUT.hand.y;
  const cards = [];
  for (let i = 0; i < n; i++) {
    const mid = (n - 1) / 2;
    const angle = n > 1 ? (i - mid) * 0.02 : 0;
    cards.push({ i, x: startX + i * spacing, y, w, h, rotation: angle });
  }
  return cards;
}

export function lineLayout(count, top) {
  const w = LAYOUT.lineCard.width;
  const h = LAYOUT.lineCard.height;
  const n = Math.max(0, count);
  const gap = 18;
  const total = n * w + Math.max(0, n - 1) * gap;
  const startX = 600 - total / 2;
  const cards = [];
  for (let i = 0; i < n; i++) {
    cards.push({ i, x: startX + i * (w + gap), y: top, w, h });
  }
  return cards;
}
