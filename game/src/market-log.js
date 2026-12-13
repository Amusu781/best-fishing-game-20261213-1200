// The catch log and the market bell. Every fish landed is written down with
// its weight and worth; at the bell the day's catch becomes coins, and coins
// become gear that changes how the next day fishes.

import { GEAR } from './fish-species.js';

export function makeLog() {
  return { entries: [], totalCaught: 0, bestKg: 0, daysFished: 0 };
}

export function logCatch(log, catchInfo, spotName, clock) {
  const entry = {
    name: catchInfo.species.name,
    kg: catchInfo.kg,
    value: catchInfo.value,
    grade: catchInfo.grade,
    spot: spotName,
    clock,
    sold: false,
  };
  log.entries.push(entry);
  log.totalCaught++;
  if (entry.kg > log.bestKg) log.bestKg = entry.kg;
  return entry;
}

export function basketValue(log) {
  return log.entries.filter((e) => !e.sold).reduce((s, e) => s + e.value, 0);
}

export function sellBasket(log) {
  const unsold = log.entries.filter((e) => !e.sold);
  const coins = unsold.reduce((s, e) => s + e.value, 0);
  for (const e of unsold) e.sold = true;
  return { coins, count: unsold.length };
}

// The three shop rows, each showing the next tier up (or MAXED).
export function shopRows(gear) {
  return ['rod', 'line', 'lure'].map((kind) => {
    const tier = gear[kind];
    const next = GEAR[kind][tier + 1] || null;
    return { kind, current: GEAR[kind][tier], next, tier };
  });
}

export function buyNext(state, kind) {
  const row = shopRows(state.gear).find((r) => r.kind === kind);
  if (!row.next) return 'maxed';
  if (state.coins < row.next.price) return 'poor';
  state.coins -= row.next.price;
  state.gear[kind]++;
  return 'bought';
}
