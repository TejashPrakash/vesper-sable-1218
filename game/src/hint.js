// VESPER & SABLE - player play hint computed from hand and available wax
export function bestPlay(state) {
  if (!state) return null;
  const hand = (state.hand || []).filter((card) => card && !card.held && card.cost <= state.wax);
  if (!hand.length) return null;

  let best = null;
  const totalMasks = 1 << hand.length;
  for (let mask = 1; mask < totalMasks; mask++) {
    const cards = [];
    let cost = 0;
    let basePower = 0;
    let waxCount = 0;
    const costCounts = {};
    for (let i = 0; i < hand.length; i++) {
      if (!(mask & (1 << i))) continue;
      const card = hand[i];
      cards.push(card);
      cost += card.cost;
      basePower += card.power || 0;
      if (card.suit === 'WAX') waxCount += 1;
      costCounts[card.cost] = (costCounts[card.cost] || 0) + 1;
    }
    if (cost > state.wax) continue;
    // A WAX pair gives +2 power to the two cards already in the line.
    const matched = Object.values(costCounts).some((count) => count >= 2);
    const power = basePower + (waxCount >= 2 ? 4 : 0) + (matched ? 1 : 0);
    const better = !best
      || power > best.power
      || (power === best.power && (cost < best.cost || (cost === best.cost && cards.length < best.cards.length)));
    if (better) best = { cards, power, cost };
  }
  return best;
}

export function formatHint(state) {
  const best = bestPlay(state);
  if (!best) return 'Hint: no playable card';
  const names = best.cards.map((card) => card.name).join(' + ');
  return `Hint: ${names} = ${best.power} power`;
}
