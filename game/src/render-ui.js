// Interface that stays out of the water: a top ledger bar, spot tabs, the
// catch log down the right edge, gear along the bottom, and one caption line
// narrating the moment. Labels sit in the scene, next to what they name.

import { SPOTS, GEAR } from './fish-species.js';
import { TIDES, clockLabel, quotaForDay } from './tide-clock.js';
import { basketValue, shopRows } from './market-log.js';
import { drawFish, W, H } from './render-water.js';

export const INK = '#f6efdd';
const PANEL = 'rgba(16,30,44,0.82)';
const GOLD = '#ffd23e';

export function panel(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r || 12);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,62,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function text(ctx, s, x, y, size, color, align, weight) {
  ctx.font = (weight || 600) + ' ' + size + 'px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || INK;
  ctx.fillText(s, x, y);
}

export function drawHUD(ctx, st) {
  ctx.fillStyle = 'rgba(12,24,38,0.88)';
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 56, W, 2.5);
  text(ctx, 'FIRST LIGHT LAGOON', 18, 21, 19, GOLD, 'left', 800);
  text(ctx, 'read the rings · set the hook', 18, 42, 12.5, '#bcd2e0');
  const tide = TIDES[st.tideIdx];
  text(ctx, 'Day ' + st.day + (st.freeMode ? ' · FREE FISHING' : ''), 322, 21, 17, INK, 'left', 800);
  text(ctx, clockLabel(st.hours) + ' · ' + tide.name + ' — ' + tide.note, 322, 42, 12.5, '#bcd2e0');
  text(ctx, st.spot.name, 700, 21, 17, INK, 'left', 800);
  text(ctx, st.spot.blurb.length > 42 ? st.spot.blurb.slice(0, 42) + '…' : st.spot.blurb, 700, 42, 12, '#bcd2e0');
  // Right ledger: catches counted, basket, coins, quota
  const quota = quotaForDay(st.day);
  const basket = basketValue(st.log);
  text(ctx, '🐟 ' + st.log.totalCaught + ' caught', 1262, 17, 15.5, INK, 'right', 800);
  text(ctx, 'basket ' + basket + 'c · purse ' + st.coins + 'c', 1262, 37, 13, '#ffe9a8', 'right', 700);
  if (!st.freeMode) {
    const qx = 1112, qw = 150;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(qx, 47, qw, 6, 3); ctx.fill();
    ctx.fillStyle = basket >= quota ? '#7dd87d' : GOLD;
    ctx.beginPath(); ctx.roundRect(qx, 47, qw * Math.min(1, basket / quota), 6, 3); ctx.fill();
    text(ctx, 'quota ' + Math.min(basket, quota) + '/' + quota + 'c', qx - 8, 50, 11.5, '#ffe9a8', 'right', 700);
  }
}

export function drawSpotTabs(ctx, st) {
  st.clickRegions = st.clickRegions || [];
  let x = 16;
  SPOTS.forEach((sp, i) => {
    const locked = st.day < sp.unlockDay && !st.freeMode;
    const label = (i + 1) + ' ' + sp.name + (locked ? ' 🔒d' + sp.unlockDay : '');
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(label).width + 22;
    const active = st.spot.id === sp.id;
    ctx.beginPath(); ctx.roundRect(x, 66, w, 27, 13);
    ctx.fillStyle = active ? 'rgba(255,210,62,0.92)' : 'rgba(16,30,44,0.66)';
    ctx.fill();
    if (!active) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); }
    text(ctx, label, x + w / 2, 80, 13, active ? '#22304a' : locked ? '#8fa5b5' : INK, 'center', 700);
    st.clickRegions.push({ x, y: 66, w, h: 27, action: 'spot:' + i });
    x += w + 8;
  });
}

export function drawLog(ctx, st, compact) {
  const x = 992, y = 106, w = 272;
  const rows = st.log.entries.slice(-6).reverse();
  const h = 44 + Math.max(1, rows.length) * 34 + 40;
  panel(ctx, x, y, w, h, 14);
  text(ctx, 'CATCH LOG — day ' + st.day, x + 16, y + 22, 14.5, GOLD, 'left', 800);
  text(ctx, st.log.totalCaught + ' fish', x + w - 16, y + 22, 13, '#bcd2e0', 'right', 700);
  if (!rows.length) {
    text(ctx, 'Nothing yet. The lagoon is waiting.', x + 16, y + 58, 13.5, '#bcd2e0');
  }
  rows.forEach((e, i) => {
    const ry = y + 52 + i * 34;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.0)';
    ctx.fillRect(x + 8, ry - 15, w - 16, 32);
    text(ctx, e.name, x + 16, ry - 5, 13.5, INK, 'left', 700);
    text(ctx, e.grade + ' · ' + e.clock + (e.sold ? ' · sold' : ''), x + 16, ry + 11, 11, '#93aebf');
    text(ctx, e.kg.toFixed(1) + ' kg', x + w - 66, ry + 2, 13.5, '#ffe9a8', 'right', 700);
    text(ctx, e.value + 'c', x + w - 16, ry + 2, 13.5, GOLD, 'right', 800);
  });
  const by = y + h - 20;
  ctx.strokeStyle = 'rgba(255,210,62,0.4)';
  ctx.beginPath(); ctx.moveTo(x + 14, by - 13); ctx.lineTo(x + w - 14, by - 13); ctx.stroke();
  text(ctx, "Basket — what today is worth", x + 16, by + 2, 12.5, '#bcd2e0');
  text(ctx, basketValue(st.log) + 'c', x + w - 16, by + 2, 16, GOLD, 'right', 800);
  return h;
}

export function drawGearStrip(ctx, st) {
  const items = [
    ['🎣', GEAR.rod[st.gear.rod].name],
    ['🧵', GEAR.line[st.gear.line].name],
    ['🪱', GEAR.lure[st.gear.lure].name],
  ];
  let x = 16;
  for (const [icon, name] of items) {
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(name).width + 44;
    ctx.beginPath(); ctx.roundRect(x, 632, w, 30, 15);
    ctx.fillStyle = 'rgba(16,30,44,0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, icon + ' ' + name, x + w / 2, 648, 13, INK, 'center', 700);
    x += w + 9;
  }
  text(ctx, 'B market bell · F free fishing · M mute', x + 6, 648, 12.5, 'rgba(246,239,221,0.85)');
}

export function drawCaption(ctx, st) {
  ctx.fillStyle = 'rgba(10,20,32,0.9)';
  ctx.fillRect(0, H - 46, W, 46);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, H - 46, W, 2);
  text(ctx, st.caption, 20, H - 23, 17, INK, 'left', 700);
  text(ctx, st.hint, W - 20, H - 23, 13.5, '#bcd2e0', 'right');
}

export function drawTension(ctx, st) {
  const f = st.fight;
  const x = 408, y = 596, w = 464, h = 20;
  panel(ctx, x - 16, y - 34, w + 32, 74, 14);
  text(ctx, 'LINE TENSION', x, y - 17, 12.5, GOLD, 'left', 800);
  text(ctx, f.dist.toFixed(1) + ' m to the dock', x + w, y - 17, 13, INK, 'right', 700);
  const safe = GEAR.line[st.gear.line].safe;
  const zones = [[0, 12, '#5d7a94'], [12, safe, '#4caf6d'], [safe, 88, '#e8a83e'], [88, 100, '#d83a2e']];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c;
    ctx.fillRect(x + (a / 100) * w, y, ((b - a) / 100) * w, h);
  }
  ctx.strokeStyle = 'rgba(10,20,32,0.7)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
  const nx = x + Math.min(100, f.tension) / 100 * w;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 7); ctx.lineTo(nx - 7, y - 16); ctx.lineTo(nx + 7, y - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 1.6, y - 4, 3.2, h + 8);
  text(ctx, 'slack', x + 26, y + h + 11, 10.5, '#93aebf', 'center');
  text(ctx, 'hold here', x + ((12 + safe) / 2 / 100) * w, y + h + 11, 10.5, '#9fe0ae', 'center', 700);
  text(ctx, 'SNAP', x + 0.94 * w, y + h + 11, 10.5, '#ff9a8a', 'center', 800);
  if (f.running > 0) text(ctx, '⚠ IT RUNS — EASE OFF!', x + w / 2, y - 17, 14.5, '#ff9a8a', 'center', 800);
  else if (f.telegraph > 0) text(ctx, 'it gathers itself…', x + w / 2, y - 17, 13, '#ffd9a0', 'center', 700);
}

export function drawPower(ctx, st) {
  const x = 408, y = 596, w = 464, h = 20;
  panel(ctx, x - 16, y - 34, w + 32, 74, 14);
  text(ctx, 'CAST POWER', x, y - 17, 12.5, GOLD, 'left', 800);
  text(ctx, 'release to cast — farther is deeper', x + w, y - 17, 13, INK, 'right', 700);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7dd8c9'); grad.addColorStop(0.55, '#ffd23e'); grad.addColorStop(1, '#e86a3a');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * st.power, h);
  ctx.strokeStyle = 'rgba(10,20,32,0.7)'; ctx.strokeRect(x, y, w, h);
  text(ctx, 'shallow', x + w * 0.16, y + h + 11, 10.5, '#bcd2e0', 'center');
  text(ctx, 'mid-water', x + w * 0.5, y + h + 11, 10.5, '#ffe9a8', 'center', 700);
  text(ctx, 'deep', x + w * 0.85, y + h + 11, 10.5, '#ffb37a', 'center', 700);
}

export function nameTag(ctx, label, sub, x, y) {
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  const w = Math.max(ctx.measureText(label).width, ctx.measureText(sub).width) + 28;
  panel(ctx, x - w / 2, y - 26, w, 52, 12);
  text(ctx, label, x, y - 9, 15, GOLD, 'center', 800);
  text(ctx, sub, x, y + 12, 12.5, INK, 'center', 700);
  ctx.fillStyle = PANEL;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 26); ctx.lineTo(x + 8, y + 26); ctx.lineTo(x, y + 40);
  ctx.closePath(); ctx.fill();
}

export function drawTitle(ctx, st) {
  ctx.fillStyle = 'rgba(10,20,36,0.42)';
  ctx.fillRect(0, 56, W, H - 56);
  panel(ctx, 300, 150, 680, 372, 22);
  text(ctx, 'FIRST LIGHT LAGOON', W / 2, 206, 46, GOLD, 'center', 800);
  text(ctx, 'Read the rings, set the hook', W / 2, 246, 23, INK, 'center', 700);
  text(ctx, '6 spots · 18 species · 5 tides · 1 market bell', W / 2, 282, 17, '#bcd2e0', 'center', 700);
  const lines = [
    'Hold mouse / SPACE to charge the cast, release to throw.',
    'Nibbles lie — small rings, timid dips. Wait for the DEEP ring,',
    'then strike. Reel in bursts; ease off when the fish runs.',
    'Fill the basket before the bell, sell, buy better gear,',
    'and unlock new water day by day. Or press F and fish free.',
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 326 + i * 27, 16.5, INK, 'center'));
  const pulse = 0.75 + Math.sin(st.t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  CLICK OR PRESS SPACE TO CAST OFF', W / 2, 486, 19, GOLD, 'center', 800);
  ctx.globalAlpha = 1;
}

export function drawLandedCard(ctx, st) {
  const c = st.landed;
  const x = 742, y = 150, w = 392, h = 252;
  panel(ctx, x, y, w, h, 18);
  text(ctx, '🎣 LANDED!  #' + st.log.totalCaught + ' in the log', x + w / 2, y + 30, 16, GOLD, 'center', 800);
  drawFish(ctx, c.species, x + w / 2, y + 102, 232, 1, st.t * 7);
  text(ctx, c.species.name, x + w / 2, y + 168, 24, INK, 'center', 800);
  text(ctx, c.grade + ' · ' + c.kg.toFixed(1) + ' kg · worth ' + c.value + ' coins', x + w / 2, y + 198, 16.5, '#ffe9a8', 'center', 700);
  text(ctx, 'basket now ' + basketValue(st.log) + 'c of ' + quotaForDay(st.day) + 'c quota', x + w / 2, y + 226, 14, '#bcd2e0', 'center');
}

export function drawMarket(ctx, st) {
  ctx.fillStyle = 'rgba(10,18,30,0.55)';
  ctx.fillRect(0, 56, W, H - 56);
  const x = 190, y = 92, w = 900, h = 540;
  panel(ctx, x, y, w, h, 20);
  // Awning stripes
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? '#c8543a' : '#f2e2c4';
    ctx.fillRect(x + 14 + i * ((w - 28) / 12), y + 12, (w - 28) / 12, 20);
  }
  text(ctx, '🔔 THE MARKET BELL — ' + (st.marketReason || 'day ' + st.day + ' reckoning'), x + w / 2, y + 58, 25, GOLD, 'center', 800);
  const quota = quotaForDay(st.day);
  const basket = basketValue(st.log);
  const verdict = st.freeMode ? 'Free fishing: sell when you like, no quota hangs over you.'
    : basket >= quota ? 'Quota met — the market keeper grins. ✓'
    : 'Short of the ' + quota + 'c quota by ' + (quota - basket) + 'c. Tomorrow, then.';
  text(ctx, verdict, x + w / 2, y + 88, 15.5, INK, 'center', 700);

  // Left: the day's worth, itemised
  text(ctx, "TODAY'S CATCH", x + 36, y + 124, 14.5, GOLD, 'left', 800);
  const rows = st.log.entries.filter((e) => !e.sold).slice(-8);
  if (!rows.length) text(ctx, 'Basket empty — already sold, or a quiet day.', x + 36, y + 156, 14, '#bcd2e0');
  rows.forEach((e, i) => {
    const ry = y + 152 + i * 30;
    text(ctx, e.name, x + 36, ry, 14.5, INK, 'left', 700);
    text(ctx, e.kg.toFixed(1) + ' kg', x + 300, ry, 14, '#ffe9a8', 'right');
    text(ctx, e.value + 'c', x + 356, ry, 14.5, GOLD, 'right', 800);
  });
  const ty = y + 152 + Math.max(rows.length, 1) * 30 + 8;
  ctx.strokeStyle = 'rgba(255,210,62,0.45)';
  ctx.beginPath(); ctx.moveTo(x + 36, ty - 14); ctx.lineTo(x + 356, ty - 14); ctx.stroke();
  text(ctx, 'Day ' + st.day + ' was worth', x + 36, ty + 8, 15, INK, 'left', 700);
  text(ctx, basket + 'c', x + 356, ty + 8, 19, GOLD, 'right', 800);
  text(ctx, 'Purse: ' + st.coins + ' coins · ' + st.log.totalCaught + ' fish all told · best ' + st.log.bestKg.toFixed(1) + ' kg', x + 36, ty + 40, 13.5, '#bcd2e0');

  // Right: gear shop
  text(ctx, 'GEAR STALL — better gear, deeper water', x + 404, y + 124, 14.5, GOLD, 'left', 800);
  st.clickRegions = st.clickRegions || [];
  shopRows(st.gear).forEach((row, i) => {
    const ry = y + 146 + i * 92;
    ctx.beginPath(); ctx.roundRect(x + 404, ry, w - 440, 80, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.2; ctx.stroke();
    const icon = row.kind === 'rod' ? '🎣' : row.kind === 'line' ? '🧵' : '🪱';
    text(ctx, icon + ' ' + row.current.name + '  ' + '●'.repeat(row.tier + 1) + '○'.repeat(2 - row.tier), x + 422, ry + 22, 16, INK, 'left', 800);
    if (row.next) {
      text(ctx, '→ ' + row.next.name + ': ' + row.next.note, x + 422, ry + 48, 13.5, '#bcd2e0');
      const afford = st.coins >= row.next.price;
      ctx.beginPath(); ctx.roundRect(x + w - 150, ry + 16, 114, 48, 12);
      ctx.fillStyle = afford ? GOLD : 'rgba(255,255,255,0.14)';
      ctx.fill();
      text(ctx, 'BUY ' + row.next.price + 'c', x + w - 93, ry + 40, 15, afford ? '#22304a' : '#8fa5b5', 'center', 800);
      st.clickRegions.push({ x: x + w - 150, y: ry + 16, w: 114, h: 48, action: 'buy:' + row.kind });
    } else {
      text(ctx, 'The finest the stall sells. MAXED.', x + 422, ry + 48, 13.5, '#9fe0ae');
    }
  });

  // Bottom buttons
  const by = y + h - 62;
  const buttons = [
    ['sell', basket > 0 ? '💰 SELL BASKET · +' + basket + 'c' : 'BASKET SOLD ✓', 250],
    ['nextday', st.freeMode ? '☀ KEEP FISHING' : '☀ START DAY ' + (st.day + 1), 250],
    ['close', '↩ BACK TO THE WATER', 250],
  ];
  let bx = x + 36;
  for (const [action, label, bw] of buttons) {
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 46, 13);
    ctx.fillStyle = action === 'nextday' ? GOLD : 'rgba(255,255,255,0.13)';
    ctx.fill();
    text(ctx, label, bx + bw / 2, by + 23, 15, action === 'nextday' ? '#22304a' : INK, 'center', 800);
    st.clickRegions.push({ x: bx, y: by, w: bw, h: 46, action });
    bx += bw + 18;
  }
}
