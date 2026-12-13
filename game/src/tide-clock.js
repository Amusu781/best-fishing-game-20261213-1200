// The day runs 05:30 to 18:30. Five tides roll through it; each one changes
// which species feed and how boldly they take. The sky follows the clock.

export const DAY_START = 5.5;   // 05:30
export const DAY_END = 18.5;    // 18:30, the market bell

export const TIDES = [
  { name: 'Dawn Slack', from: 5.5, bite: 1.25, note: 'still water, bold takes' },
  { name: 'Flood Rise', from: 8.1, bite: 1.1, note: 'the lagoon fills, fish move in' },
  { name: 'High Water', from: 10.7, bite: 0.9, note: 'deep and slow at noon' },
  { name: 'Ebb Run', from: 13.3, bite: 1.15, note: 'current carries food past the reeds' },
  { name: 'Dusk Still', from: 15.9, bite: 1.3, note: 'last light, last chances' },
];

export function tideAt(hours) {
  let idx = 0;
  for (let i = 0; i < TIDES.length; i++) if (hours >= TIDES[i].from) idx = i;
  return idx;
}

export function clockLabel(hours) {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

// 0 at dawn, 0.5 at noon, 1 at dusk — drives sun position and warmth.
export function sunPhase(hours) {
  return Math.max(0, Math.min(1, (hours - DAY_START) / (DAY_END - DAY_START)));
}

export function quotaForDay(day) {
  return 140 + (day - 1) * 110; // coins of fish the market expects
}
