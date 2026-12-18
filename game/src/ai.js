// VESPER & SABLE - rival intent preview (mirrors takeRivalTurn's greedy choice)
export function computeRivalIntent(rivalHand, wax = 3) {
  const pool = (rivalHand || []).map((card) => ({ ...card }));
  const picked = [];
  let remaining = wax;
  while (remaining > 0 && pool.length > 0) {
    let bestIdx = -1;
    let bestRatio = -1;
    for (let i = 0; i < pool.length; i++) {
      if (pool[i].cost > remaining) continue;
      const ratio = pool[i].power / pool[i].cost;
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    const card = pool.splice(bestIdx, 1)[0];
    picked.push(card);
    remaining -= card.cost;
  }
  return {
    cards: picked,
    power: picked.reduce((sum, card) => sum + (card.power || 0), 0)
  };
}

export function formatIntent(rivalHand, wax = 3) {
  const { cards, power } = computeRivalIntent(rivalHand, wax);
  if (!cards.length) return 'Sable next: holds the pen';
  const names = cards.map((card) => card.name).join(' + ');
  return `Sable next: ${names} = ${power} power`;
}

// One-line counter suggestion for the rival's planned play
export function formatCounter(rivalHand, wax = 3) {
  const { cards } = computeRivalIntent(rivalHand, wax);
  if (!cards.length) return 'Counters: press the attack';
  if (cards.some((card) => card.suit === 'WAX')) return 'Counters: hold a Thorn card';
  if (cards.some((card) => card.suit === 'INK')) return 'Counters: end the turn early';
  if (cards.some((card) => card.suit === 'KEY')) return 'Counters: race with WAX';
  if (cards.some((card) => card.suit === 'THORN')) return 'Counters: out-power with WAX';
  return 'Counters: hold a Thorn card';
}
