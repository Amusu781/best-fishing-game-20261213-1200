// First Light Lagoon — read the rings, set the hook.
// 6 spots, 18 species, 5 tides, 1 market bell. This file runs the day:
// aim, charge, cast, wait, strike, fight, land, sell, upgrade, repeat.

import { SPOTS, SPECIES, GEAR, pickSpecies, rollCatch } from './fish-species.js';
import { DAY_START, DAY_END, TIDES, tideAt, clockLabel, quotaForDay } from './tide-clock.js';
import { WATER_Y, CAST_MIN_X, CAST_MAX_X, depthAt, DEPTH_NAMES, planBite, startFight, tickFight } from './cast-and-reel.js';
import { makeLog, logCatch, basketValue, sellBasket, buyNext } from './market-log.js';
import { drawScene, drawLine, drawBobber, drawRings, drawParticles, drawFish, W, H } from './render-water.js';
import { drawHUD, drawSpotTabs, drawLog, drawGearStrip, drawCaption, drawTension, drawPower, drawTitle, drawLandedCard, drawMarket, nameTag, text, panel } from './render-ui.js';
import { input, attachInput, freshPress } from './input.js';
import { wakeAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const rand = mulberry32(shotMode ? 20261213 : (Date.now() % 2147483647));

const st = {
  mode: 'title',            // title | aim | charge | fly | wait | fight | landed | market
  t: 0,
  day: 1,
  hours: DAY_START + 0.2,
  tideIdx: 0,
  spot: SPOTS[0],
  coins: 40,
  gear: { rod: 0, line: 0, lure: 0 },
  log: makeLog(),
  freeMode: false,
  muted: false,
  power: 0,
  powerDir: 1,
  castX: 820,
  bobber: { x: 820, y: WATER_Y + 6, dip: 0 },
  flyT: 0,
  bite: null,               // {plan, elapsed, phase, species, catchInfo, shadowX}
  fight: null,
  landed: null,
  landedT: 0,
  rings: [],
  particles: [],
  shadows: [],
  lean: 0,
  rodBend: 0,
  caption: 'First light on the lagoon. The fish are waking up hungry.',
  hint: 'hold mouse / SPACE to charge a cast',
  marketReason: '',
  clickRegions: [],
  prevHeld: false,
  frozen: false,
};

for (let i = 0; i < 5; i++) {
  st.shadows.push({
    sp: SPECIES[Math.floor(rand() * SPECIES.length)],
    x: 420 + rand() * 760,
    y: WATER_Y + 90 + rand() * 190,
    dir: rand() > 0.5 ? 1 : -1,
    speed: 14 + rand() * 22,
    len: 44 + rand() * 44,
    phase: rand() * 9,
  });
}

function say(caption, hint) {
  st.caption = caption;
  if (hint) st.hint = hint;
}

function spawnRing(x, y, kind) {
  st.rings.push({ x, y, r: kind === 'take' ? 14 : 7, max: kind === 'take' ? 118 : 52, kind });
}
function spawnSplash(x, y, n, power) {
  for (let i = 0; i < n; i++) {
    st.particles.push({
      x, y,
      vx: (rand() - 0.5) * 190 * (power || 1),
      vy: -(60 + rand() * 190 * (power || 1)),
      r: 1.6 + rand() * 3.2,
      life: 0.55 + rand() * 0.6,
    });
  }
}

function landingFor(power) {
  const reach = 545 * GEAR.rod[st.gear.rod].cast;
  return Math.min(CAST_MAX_X, CAST_MIN_X + power * reach);
}

function doCast() {
  st.castX = landingFor(st.power);
  st.mode = 'fly';
  st.flyT = 0;
  st.rodBend = 0.15;
  sfx.cast();
  say('Away it goes — ' + DEPTH_NAMES[depthAt(st.castX)] + ' at ' + st.spot.name + '.', 'watch the bobber…');
}

function landBobber() {
  st.mode = 'wait';
  st.bobber = { x: st.castX, y: WATER_Y + 7, dip: 0 };
  const depth = depthAt(st.castX);
  const sp = pickSpecies(st.spot.id, st.tideIdx, depth, st.gear.lure, rand);
  st.bite = {
    plan: planBite(rand, TIDES[st.tideIdx].bite),
    elapsed: 0,
    nextEvent: 0,
    phase: 'waiting',
    takeT: 0,
    species: sp,
    catchInfo: rollCatch(sp, rand),
    shadowX: st.castX + (rand() > 0.5 ? 240 : -240),
    depth,
  };
  spawnRing(st.castX, WATER_Y + 9, 'nibble');
  spawnSplash(st.castX, WATER_Y + 6, 12, 0.7);
  sfx.plop();
  say('Bobber down in the ' + DEPTH_NAMES[depth] + '. ' + TIDES[st.tideIdx].name + ' — ' + TIDES[st.tideIdx].note + '.',
    'nibbles lie · strike only on the DEEP ring');
}

function strike() {
  const b = st.bite;
  if (!b) return;
  if (b.phase === 'take') {
    st.mode = 'fight';
    st.fight = startFight(b.catchInfo, rand);
    st.fight.castX = st.castX;
    st.rodBend = 0.85;
    spawnSplash(st.castX, WATER_Y + 4, 42, 1.5);
    spawnRing(st.castX, WATER_Y + 9, 'take');
    sfx.strike(); sfx.take();
    say('HOOKED! A ' + b.catchInfo.species.name + ' — about ' + b.catchInfo.kg.toFixed(1) + ' kg of trouble.',
      'hold to reel · ease off when it runs');
  } else {
    // Struck at a nibble, or at nothing: the fish is gone and knows your name.
    st.mode = 'aim';
    st.bite = null;
    st.rodBend = 0.3;
    spawnSplash(st.castX, WATER_Y + 6, 16, 0.8);
    sfx.snap();
    say(b.phase === 'nibble'
      ? 'Too eager! That was a nibble — the fish felt the hook and left.'
      : 'You struck at empty water. Patience: wait for the deep ring.',
      'hold to charge the next cast');
  }
}

function endFight(result) {
  const b = st.bite;
  const c = b.catchInfo;
  st.fight = null;
  st.rodBend = 0.1;
  if (result === 'landed') {
    logCatch(st.log, c, st.spot.name, clockLabel(st.hours));
    st.landed = c;
    st.landedT = 0;
    st.mode = 'landed';
    spawnSplash(330, WATER_Y + 30, 46, 1.4);
    sfx.landed();
    const basket = basketValue(st.log);
    say('LANDED — ' + c.grade + ' ' + c.species.name + ', ' + c.kg.toFixed(1) + ' kg, worth ' + c.value + ' coins. #' + st.log.totalCaught + ' in the log.',
      basket >= quotaForDay(st.day) && !st.freeMode
        ? 'quota met! Press B for the market bell'
        : 'basket ' + basket + 'c · quota ' + quotaForDay(st.day) + 'c');
  } else {
    st.mode = 'aim';
    sfx.snap();
    say(result === 'snapped'
      ? 'SNAP! The ' + c.species.name + ' took your ' + GEAR.lure[st.gear.lure].name + ' and your pride.'
      : 'It shook free in the slack. Keep some bend in the rod, always.',
      'hold to charge the next cast');
  }
  st.bite = null;
}

function openMarket(reason) {
  st.mode = 'market';
  st.marketReason = reason;
  sfx.bell();
  say('The market bell rings over ' + st.spot.name + '. Time to see what the day was worth.',
    'sell the basket · upgrade gear · start tomorrow');
}

function nextDay() {
  if (!st.freeMode) st.day++;
  st.hours = DAY_START + 0.15;
  st.tideIdx = tideAt(st.hours);
  st.mode = 'aim';
  const unlocked = SPOTS.filter((s) => s.unlockDay === st.day).map((s) => s.name);
  say('Day ' + st.day + ' at first light.' + (unlocked.length ? ' New water unlocked: ' + unlocked.join(' and ') + '!' : ''),
    'quota ' + quotaForDay(st.day) + 'c · hold to charge a cast');
}

function setSpot(i) {
  const sp = SPOTS[i];
  if (!sp) return;
  if (st.day < sp.unlockDay && !st.freeMode) {
    sfx.deny();
    say(sp.name + ' opens on day ' + sp.unlockDay + '. Earn your way there.', 'keys 1–6 change spot');
    return;
  }
  st.spot = sp;
  say(sp.name + '. ' + sp.blurb, 'hold to charge a cast');
}

function onKey(k) {
  wakeAudio();
  if (k >= '1' && k <= '6' && (st.mode === 'aim' || st.mode === 'title')) setSpot(Number(k) - 1);
  else if (k === 'b' && st.mode !== 'fight' && st.mode !== 'market' && st.mode !== 'title') openMarket('you rang it early, day ' + st.day);
  else if (k === 'f') {
    st.freeMode = !st.freeMode;
    say(st.freeMode ? 'Free fishing: no quota, no bell, every spot open.' : 'Back to the quota days. The market expects ' + quotaForDay(st.day) + 'c.',
      'hold to charge a cast');
  } else if (k === 'm') {
    st.muted = !st.muted;
    say(st.muted ? 'Lagoon sounds off.' : 'Lagoon sounds on.', st.hint);
  }
}

attachInput(canvas, onKey);
canvas.addEventListener('pointerdown', () => {
  wakeAudio();
  // Market buttons and spot tabs get first claim on a click.
  for (const r of st.clickRegions) {
    if (input.mx >= r.x && input.mx <= r.x + r.w && input.my >= r.y && input.my <= r.y + r.h) {
      handleAction(r.action);
      input.held = false;
      input.pressedAt = -1;
      return;
    }
  }
});

function handleAction(action) {
  if (action.startsWith('spot:')) {
    if (st.mode === 'aim' || st.mode === 'title') setSpot(Number(action.slice(5)));
  } else if (action.startsWith('buy:')) {
    const res = buyNext(st, action.slice(4));
    if (res === 'bought') { sfx.coin(); say('Bought! ' + GEAR[action.slice(4)][st.gear[action.slice(4)]].name + ' — feel the difference tomorrow.', st.hint); }
    else if (res === 'poor') { sfx.deny(); say('Not enough coins yet. The basket pays for gear.', st.hint); }
  } else if (action === 'sell') {
    const { coins, count } = sellBasket(st.log);
    if (coins > 0) { st.coins += coins; sfx.coin(); say('Sold ' + count + ' fish for ' + coins + ' coins. Purse: ' + st.coins + 'c.', st.hint); }
  } else if (action === 'nextday') nextDay();
  else if (action === 'close') {
    st.mode = 'aim';
    say('Back to the water at ' + st.spot.name + '.', 'hold to charge a cast');
  }
}

function update(dt) {
  input.frame++;
  st.t += dt;
  st.clickRegions = [];

  // Ambient life
  for (const s of st.shadows) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 6;
    if (s.x > 1230) s.dir = -1;
    if (s.x < 360) s.dir = 1;
  }
  st.rings = st.rings.filter((r) => (r.r += dt * (r.kind === 'take' ? 95 : 46)) < r.max);
  for (const p of st.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt;
  }
  st.particles = st.particles.filter((p) => p.life > 0);
  st.rodBend += ((st.mode === 'fight' ? 0.45 + st.fight.tension / 160 : st.mode === 'charge' ? st.power * 0.8 : 0.06) - st.rodBend) * Math.min(1, dt * 7);
  st.lean += ((st.mode === 'fight' ? (st.fight.running > 0 ? 0.7 : 0.25) : 0) - st.lean) * Math.min(1, dt * 5);

  const pressed = freshPress();
  const released = st.prevHeld && !input.held;
  st.prevHeld = input.held;

  // The clock only runs while you are actually fishing.
  if (['aim', 'charge', 'fly', 'wait', 'fight'].includes(st.mode)) {
    st.hours += dt / 46; // one game hour ≈ 46 seconds
    const newTide = tideAt(st.hours);
    if (newTide !== st.tideIdx) {
      st.tideIdx = newTide;
      if (st.mode === 'aim') say('The tide turns: ' + TIDES[newTide].name + ' — ' + TIDES[newTide].note + '.', st.hint);
    }
    if (st.hours >= DAY_END && !st.freeMode && st.mode !== 'fight') {
      st.hours = DAY_END;
      openMarket('the bell at dusk, day ' + st.day);
      return;
    }
    if (st.hours >= DAY_END && st.freeMode) st.hours = DAY_START + 0.1;
  }

  switch (st.mode) {
    case 'title':
      if (pressed) {
        st.mode = 'aim';
        say('Day 1, first light. Quota: ' + quotaForDay(1) + 'c of fish before the dusk bell.',
          'hold mouse / SPACE to charge · release to cast');
      }
      break;
    case 'aim':
      if (pressed) { st.mode = 'charge'; st.power = 0; st.powerDir = 1; }
      break;
    case 'charge':
      st.power += st.powerDir * dt * 0.85;
      if (st.power >= 1) { st.power = 1; st.powerDir = -1; }
      if (st.power <= 0) { st.power = 0; st.powerDir = 1; }
      if (released) doCast();
      break;
    case 'fly': {
      st.flyT += dt * 1.55;
      const tip = st.rodTipNow || { x: 238, y: 218 };
      const k = Math.min(1, st.flyT);
      st.bobber.x = tip.x + (st.castX - tip.x) * k;
      st.bobber.y = tip.y + (WATER_Y + 7 - tip.y) * k - Math.sin(k * Math.PI) * 150;
      if (k >= 1) landBobber();
      break;
    }
    case 'wait': {
      const b = st.bite;
      b.elapsed += dt;
      // The interested shadow slides in under the bobber.
      b.shadowX += (st.castX - 30 - b.shadowX) * Math.min(1, dt * 0.55);
      st.bobber.dip *= Math.pow(0.02, dt);
      const ev = b.plan.events[b.nextEvent];
      if (ev && b.elapsed >= ev.at) {
        b.nextEvent++;
        if (ev.kind === 'nibble') {
          b.phase = 'nibble';
          st.bobber.dip = 7;
          spawnRing(st.castX, WATER_Y + 9, 'nibble');
          sfx.nibble();
          say('A nibble — small rings, a timid dip. That is a liar. Wait…',
            'do NOT strike · the deep ring is the truth');
          setTimeout(() => { if (st.bite === b && b.phase === 'nibble') b.phase = 'waiting'; }, 850);
        } else {
          b.phase = 'take';
          b.takeT = 0;
          st.bobber.dip = 26;
          spawnRing(st.castX, WATER_Y + 9, 'take');
          spawnSplash(st.castX, WATER_Y + 4, 22, 1.1);
          sfx.take();
          say('THE DEEP RING — it has taken it down! STRIKE NOW!',
            'click / SPACE — this instant!');
        }
      }
      if (b.phase === 'take') {
        b.takeT += dt;
        st.bobber.dip = 26 + Math.sin(st.t * 22) * 4;
        if (b.takeT > b.plan.strikeWindow && !pressed) {
          st.mode = 'aim';
          st.bite = null;
          say('Too slow — it spat the hook and left a ring of bubbles.', 'hold to charge the next cast');
          break;
        }
      }
      if (pressed) strike();
      break;
    }
    case 'fight': {
      const f = st.fight;
      f.justRan = false;
      const result = tickFight(f, dt, input.held, GEAR.line[st.gear.line].safe);
      if (f.justRan) { sfx.run(); spawnSplash(fishX(), WATER_Y + 16, 20, 1.2); }
      if (input.held && Math.random() < dt * 9) sfx.reelTick();
      if (Math.random() < dt * 7) spawnSplash(fishX(), WATER_Y + 14, 3, 0.8);
      if (result) endFight(result);
      break;
    }
    case 'landed':
      st.landedT += dt;
      if (st.landedT > 3.4 || pressed) {
        st.mode = 'aim';
        say('Into the basket it goes. The ' + TIDES[st.tideIdx].name + ' is still fishing well.',
          'hold to charge the next cast');
      }
      break;
    case 'market':
      break;
  }
}

function fishX() {
  const f = st.fight;
  if (!f) return st.castX;
  const k = Math.max(0, Math.min(1, f.dist / f.startDist));
  return 318 + k * (f.castX - 318);
}

function draw() {
  drawScene(ctx, st);

  // Ambient shadows under the surface
  for (const s of st.shadows) {
    drawFish(ctx, s.sp, s.x, s.y, s.len, s.dir, s.phase, 0.11);
  }

  // Depth zones while aiming or charging
  if (st.mode === 'aim' || st.mode === 'charge') {
    const zones = [[CAST_MIN_X, 660, 'shallow'], [660, 920, 'mid-water'], [920, CAST_MAX_X, 'deep']];
    for (const [a, b, label] of zones) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.moveTo(b, WATER_Y + 16); ctx.lineTo(b, WATER_Y + 150); ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, label, (a + b) / 2, WATER_Y + 168, 13, 'rgba(246,239,221,0.75)', 'center', 700);
    }
    const tx = st.mode === 'charge' ? landingFor(st.power) : Math.max(CAST_MIN_X, Math.min(CAST_MAX_X, input.mx));
    ctx.strokeStyle = 'rgba(255,210,62,0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(tx, WATER_Y + 9, 30 + Math.sin(st.t * 4) * 4, 9, 0, 0, Math.PI * 2); ctx.stroke();
    text(ctx, DEPTH_NAMES[depthAt(tx)], tx, WATER_Y - 22, 13.5, '#ffd23e', 'center', 800);
  }

  drawRings(ctx, st.rings);

  if (st.mode === 'fly') {
    drawLine(ctx, st, st.bobber.x, st.bobber.y, 0.15);
    drawBobber(ctx, st.bobber.x, st.bobber.y, 0);
  }

  if (st.mode === 'wait' && st.bite) {
    const b = st.bite;
    // The shadow of the interested party, sliding in
    drawFish(ctx, b.species, b.shadowX, WATER_Y + 66, 76 + b.catchInfo.kg * 14,
      b.shadowX < st.castX ? 1 : -1, st.t * 7, 0.34);
    drawLine(ctx, st, st.bobber.x, st.bobber.y + st.bobber.dip - 16, b.phase === 'take' ? 0.75 : 0.3);
    drawBobber(ctx, st.bobber.x, st.bobber.y, st.bobber.dip);
    if (b.phase === 'nibble') {
      nameTag(ctx, 'a nibble…', 'small rings — WAIT', st.castX, WATER_Y - 74);
    } else if (b.phase === 'take') {
      nameTag(ctx, 'THE DEEP RING!', 'STRIKE NOW — click / SPACE', st.castX, WATER_Y - 74);
    } else {
      text(ctx, 'something is circling below…', st.castX, WATER_Y - 34, 13.5, 'rgba(246,239,221,0.9)', 'center', 700);
    }
  }

  if (st.mode === 'fight' && st.fight && st.bite) {
    const f = st.fight;
    const c = st.bite.catchInfo;
    const fx = fishX();
    const fy = WATER_Y + 40 + Math.sin(st.t * 9) * 6;
    const len = 98 + c.kg * 21;
    drawFish(ctx, c.species, fx, fy, len, f.running > 0 ? 1 : -1, st.t * 13);
    // White water around the fight
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(fx, WATER_Y + 12, len * (0.42 + i * 0.16) + Math.sin(st.t * 10 + i) * 5, 10 + i * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawLine(ctx, st, fx + (f.running > 0 ? len * 0.5 : -len * 0.5), fy, Math.min(1, f.tension / 100));
    nameTag(ctx, c.species.name, c.kg.toFixed(1) + ' kg · ' + c.value + 'c · ' + f.dist.toFixed(1) + ' m out', fx, fy - 96);
  }

  if (st.mode === 'landed' && st.landed) {
    // The catch held high at the dock, dripping and gleaming
    const bounce = Math.abs(Math.sin(st.t * 5)) * 10;
    drawFish(ctx, st.landed.species, 430, WATER_Y - 66 - bounce, 106 + st.landed.kg * 27, 1, st.t * 11);
    ctx.strokeStyle = 'rgba(255,210,62,0.85)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + st.t * 1.6;
      const r1 = 118, r2 = 138 + Math.sin(st.t * 6 + i) * 8;
      ctx.beginPath();
      ctx.moveTo(430 + Math.cos(a) * r1, WATER_Y - 66 + Math.sin(a) * r1 * 0.55);
      ctx.lineTo(430 + Math.cos(a) * r2, WATER_Y - 66 + Math.sin(a) * r2 * 0.55);
      ctx.stroke();
    }
    nameTag(ctx, st.landed.species.name, st.landed.grade + ' · ' + st.landed.kg.toFixed(1) + ' kg · ' + st.landed.value + 'c',
      430, WATER_Y - 196);
  }

  drawParticles(ctx, st.particles);
  drawHUD(ctx, st);
  if (st.mode !== 'market') drawSpotTabs(ctx, st);
  if (st.mode !== 'market' && st.mode !== 'landed' && st.mode !== 'title') drawLog(ctx, st);
  if (st.mode === 'fight') drawTension(ctx, st);
  if (st.mode === 'charge') drawPower(ctx, st);
  if (st.mode !== 'market') drawGearStrip(ctx, st);
  if (st.mode === 'title') drawTitle(ctx, st);
  if (st.mode === 'landed') drawLandedCard(ctx, st);
  if (st.mode === 'market') drawMarket(ctx, st);
  drawCaption(ctx, st);
}

// ---- Screenshot staging: ?shot=1..4 freezes a real mid-game moment ----
// These use the game's own state and renderer; nothing is composited.
function seedLog(entries) {
  for (const [name, kg, value, grade, clock] of entries) {
    const sp = SPECIES.find((s) => s.name === name);
    logCatch(st.log, { species: sp, kg, value, grade }, st.spot.name, clock);
  }
}

function stageShot(n) {
  st.frozen = true;
  st.t = 14.2;
  if (n === 1) {
    // Lead: dawn lagoon, a named jack mid-fight, line singing.
    st.day = 2; st.hours = 6.2; st.tideIdx = tideAt(st.hours);
    st.spot = SPOTS[0]; st.coins = 186;
    st.gear = { rod: 1, line: 1, lure: 1 };
    seedLog([
      ['Dawn Tilapia', 0.9, 16, 'Good', '05:48'],
      ['Silver Threadfin', 1.6, 48, 'Fine', '05:57'],
      ['Golden Croaker', 1.4, 50, 'Good', '06:05'],
      ['Ember Snapper', 1.9, 99, 'Fine', '06:11'],
    ]);
    const sp = SPECIES.find((s) => s.name === 'Copper Mangrove Jack');
    st.bite = { species: sp, catchInfo: { species: sp, kg: 2.4, value: 101, grade: 'Fine' }, phase: 'take', depth: 1 };
    st.castX = 905;
    st.mode = 'fight';
    st.fight = startFight(st.bite.catchInfo, rand);
    st.fight.dist = 6.4; st.fight.tension = 64; st.fight.castX = 905;
    st.fight.telegraph = 0.4;
    st.rodBend = 0.85; st.lean = 0.45;
    spawnRing(655, WATER_Y + 12, 'take');
    st.rings[0].r = 62;
    spawnRing(655, WATER_Y + 12, 'nibble');
    st.rings[1].r = 34;
    for (let i = 0; i < 26; i++) {
      st.particles.push({ x: 600 + rand() * 130, y: WATER_Y - 6 - rand() * 46, vx: 0, vy: 0, r: 1.8 + rand() * 3, life: 0.9 });
    }
    say('Copper Mangrove Jack on the line at first light — 2.4 kg, and it gathers itself to run.',
      'hold to reel · ease off on the run · keep tension in the green');
  } else if (n === 2) {
    // Reading the rings at the Reed Channel, late morning.
    st.day = 1; st.hours = 11.35; st.tideIdx = tideAt(st.hours);
    st.spot = SPOTS[1]; st.coins = 74;
    st.gear = { rod: 0, line: 0, lure: 1 };
    seedLog([
      ['Reed Perch', 0.6, 10, 'Good', '09:12'],
      ['Dawn Tilapia', 1.1, 20, 'Fine', '10:03'],
      ['Sandbar Whiting', 0.5, 8, 'Good', '10:41'],
    ]);
    const sp = SPECIES.find((s) => s.name === 'Reed Perch');
    st.castX = 742;
    st.bobber = { x: 742, y: WATER_Y + 7, dip: 7 };
    st.mode = 'wait';
    st.bite = {
      species: sp, catchInfo: { species: sp, kg: 0.8, value: 13, grade: 'Fine' },
      phase: 'nibble', depth: 1, shadowX: 648,
      plan: planBite(rand, 1), elapsed: 2, nextEvent: 1, takeT: 0,
    };
    st.rodBend = 0.12;
    spawnRing(742, WATER_Y + 9, 'nibble'); st.rings[0].r = 30;
    spawnRing(742, WATER_Y + 9, 'nibble'); st.rings[1].r = 15;
    say('Reed Channel, High Water: a nibble sips at the Shrimp Spoon. Small rings lie — wait for the deep one.',
      'do NOT strike yet · the deep ring is the truth');
  } else if (n === 3) {
    // The market bell at dusk: the day itemised, gear on the stall.
    st.day = 2; st.hours = 18.5; st.tideIdx = tideAt(st.hours);
    st.spot = SPOTS[5]; st.coins = 386;
    st.gear = { rod: 1, line: 1, lure: 1 };
    seedLog([
      ['Dawn Tilapia', 0.9, 16, 'Good', '05:48'],
      ['Silver Threadfin', 1.6, 48, 'Fine', '05:57'],
      ['Golden Croaker', 1.4, 50, 'Good', '06:05'],
      ['Ember Snapper', 1.9, 99, 'Fine', '06:11'],
      ['Copper Mangrove Jack', 2.4, 101, 'Fine', '06:24'],
      ['Pier Barracuda', 2.1, 92, 'Good', '17:52'],
    ]);
    st.mode = 'market';
    st.marketReason = 'the bell at dusk, day 2';
    say('Day 2 was worth 406 coins — quota smashed. The Carbon Rod is within reach.',
      'sell the basket · upgrade gear · start day 3');
  } else if (n === 4) {
    // Landed at golden hour on the Sandbar Shelf.
    st.day = 2; st.hours = 17.65; st.tideIdx = tideAt(st.hours);
    st.spot = SPOTS[3]; st.coins = 212;
    st.gear = { rod: 1, line: 1, lure: 2 };
    seedLog([
      ['Sandbar Whiting', 0.7, 11, 'Fine', '16:20'],
      ['Crown Mackerel', 1.8, 90, 'Good', '16:47'],
      ['Bluefin Trevally', 2.6, 143, 'Good', '17:15'],
    ]);
    const sp = SPECIES.find((s) => s.name === 'Golden Croaker');
    st.landed = { species: sp, kg: 2.3, value: 124, grade: 'Trophy' };
    logCatch(st.log, st.landed, st.spot.name, '17:39');
    st.mode = 'landed';
    st.rodBend = 0.2; st.lean = 0.2;
    for (let i = 0; i < 34; i++) {
      st.particles.push({ x: 350 + rand() * 170, y: WATER_Y - 130 + rand() * 110, vx: 0, vy: 0, r: 1.8 + rand() * 3.4, life: 0.95 });
    }
    spawnRing(430, WATER_Y + 14, 'take'); st.rings[0].r = 74;
    say('TROPHY Golden Croaker at golden hour — 2.3 kg, 124 coins, fish #4 today.',
      'basket 368c · quota 250c · press B for the bell');
  }
}

if (shotMode) stageShot(Number(shotMode));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!st.frozen) update(dt);
  else st.clickRegions = [];
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
