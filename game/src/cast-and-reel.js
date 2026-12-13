// The heart of the game: reading the rings and working the tension.
// A nibble is a liar — small rings, a timid dip. The take is the deep ring:
// the bobber plunges and the window to strike is short. On the hook, the
// fish runs in bursts; reel through a run and the line pays for it.

export const WATER_Y = 392;          // the surface line, canvas coords
export const ROD_TIP = { x: 238, y: 218 };
export const CAST_MIN_X = 430;       // shallow edge of the castable water
export const CAST_MAX_X = 1150;      // far drop-off at full carbon cast

export function depthAt(x) {
  if (x < 660) return 0;             // shallow
  if (x < 920) return 1;             // mid
  return 2;                          // deep
}
export const DEPTH_NAMES = ['shallow', 'mid-water', 'deep'];

// A fresh bite script: a few nibbles to test your nerve, then the take.
export function planBite(rand, biteBonus) {
  const nibbles = 1 + Math.floor(rand() * 3);
  const events = [];
  let t = 1.1 + rand() * 1.6;
  for (let i = 0; i < nibbles; i++) {
    events.push({ at: t, kind: 'nibble' });
    t += 0.9 + rand() * 1.5;
  }
  events.push({ at: t + 0.4 / biteBonus, kind: 'take' });
  return { events, strikeWindow: 0.95 };
}

// Fight state. distance in metres, tension 0..100. The fish tires over time;
// its runs get shorter as it tires, but a fresh fish runs hard and often.
export function startFight(catchInfo, rand) {
  const kg = catchInfo.kg;
  return {
    dist: 14 + kg * 4.5,
    startDist: 14 + kg * 4.5,
    tension: 34,
    stamina: 1,
    runTimer: 1.6 + rand() * 1.6,
    running: 0,          // seconds left of the current run
    telegraph: 0,        // seconds of "about to run" warning shown
    slackTimer: 0,
    kg,
    rand,
  };
}

// Advance the fight one tick. Returns 'landed' | 'snapped' | 'shook' | null.
export function tickFight(f, dt, reeling, safeTension) {
  const strength = 0.55 + f.kg * 0.22;
  f.stamina = Math.max(0.25, f.stamina - dt * 0.028);

  if (f.running > 0) {
    f.running -= dt;
    f.dist += dt * 3.4 * strength * f.stamina;
    if (reeling) f.tension += dt * 46 * strength;      // bullying a run snaps lines
    else f.tension -= dt * 30;
  } else {
    f.runTimer -= dt;
    if (f.runTimer < 0.55 && f.telegraph === 0) f.telegraph = 0.55;
    if (f.telegraph > 0) f.telegraph -= dt;
    if (f.runTimer <= 0) {
      f.running = (0.9 + f.rand() * 0.9) * f.stamina;
      f.runTimer = 2.2 + f.rand() * 2.4;
      f.telegraph = 0;
      f.justRan = true;
    }
    if (reeling) {
      f.dist -= dt * (4.6 - f.kg * 0.45);
      f.tension += dt * (13 + f.kg * 3.2);
    } else {
      f.dist += dt * 0.55 * strength;
      f.tension -= dt * 34;
    }
  }
  f.tension = Math.max(0, Math.min(112, f.tension));
  f.dist = Math.max(0, Math.min(f.startDist + 6, f.dist));

  if (f.tension < 6) { f.slackTimer += dt; } else f.slackTimer = 0;
  if (f.dist <= 0.4) return 'landed';
  if (f.tension >= 100) return 'snapped';
  if (f.slackTimer > 2.6) return 'shook';
  return null;
}

export function tensionZone(tension, safeTension) {
  if (tension < 12) return 'slack';
  if (tension <= safeTension) return 'green';
  if (tension < 88) return 'amber';
  return 'red';
}
