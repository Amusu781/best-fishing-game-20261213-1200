// Painting the lagoon: gradient sky and water, mangrove hills, a wooden dock,
// reeds, sparkle, and fish drawn from each species' own shape and markings.

import { WATER_Y, ROD_TIP } from './cast-and-reel.js';
import { sunPhase } from './tide-clock.js';

export const W = 1280;
export const H = 720;

function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

export function drawScene(ctx, st) {
  const spot = st.spot;
  const phase = sunPhase(st.hours);
  const warm = 1 - Math.abs(phase - 0.5) * 2; // 0 dawn/dusk, 1 noon

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, spot.sky[0]);
  sky.addColorStop(0.62, spot.sky[1]);
  sky.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // Sun low at the edges of the day, high and pale at noon
  const sunX = 180 + phase * 920;
  const sunY = WATER_Y - 46 - Math.sin(phase * Math.PI) * 215;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,190,0.95)');
  glow.addColorStop(0.25, 'rgba(255,190,120,0.45)');
  glow.addColorStop(1, 'rgba(255,170,100,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = warm > 0.6 ? '#fff6da' : '#ffd9a0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();

  // Dawn and dusk wash the whole sky amber; noon stays clean.
  if (warm < 0.72) {
    const wash = ctx.createLinearGradient(0, 0, 0, WATER_Y);
    wash.addColorStop(0, 'rgba(90,50,110,' + (0.34 * (1 - warm)) + ')');
    wash.addColorStop(1, 'rgba(255,140,70,' + (0.3 * (1 - warm)) + ')');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, WATER_Y);
  }

  // Clouds: slow flat-bottomed puffs, tinted by the hour
  ctx.fillStyle = warm > 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(255,214,190,0.7)';
  for (let i = 0; i < 7; i++) {
    const cx = ((hash(i * 3 + 1) * 1500 + st.t * (4 + i)) % 1500) - 110;
    const cy = 52 + hash(i * 7) * 130;
    const s = 0.7 + hash(i * 11) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38 * s, cy + 5 * s, 46 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 42 * s, cy + 4 * s, 52 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds at first and last light
  if (warm < 0.55) {
    ctx.strokeStyle = 'rgba(38,44,66,0.8)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 5; i++) {
      const bx = 620 + i * 74 + Math.sin(st.t * 0.7 + i) * 9;
      const by = 96 + (i % 3) * 26 + Math.cos(st.t * 1.3 + i * 2) * 4;
      const flap = Math.sin(st.t * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - flap); ctx.quadraticCurveTo(bx - 3, by + 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by + 3, bx + 11, by - flap);
      ctx.stroke();
    }
  }

  // Mangrove hills, two depths
  hillLayer(ctx, spot.hill, WATER_Y, 66, 0.55, 3);
  hillLayer(ctx, spot.hill, WATER_Y, 34, 0.9, 9);
  // Palm silhouettes on the far bank
  ctx.strokeStyle = spot.hill;
  for (let i = 0; i < 6; i++) {
    const px = 520 + i * 138 + hash(i * 13) * 40;
    palm(ctx, px, WATER_Y - 22 - hash(i * 5) * 16, 46 + hash(i * 17) * 26, i % 2 ? 1 : -1);
  }

  // Water
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, spot.water[0]);
  water.addColorStop(0.32, spot.water[1]);
  water.addColorStop(1, spot.water[2]);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Sun glitter path
  for (let i = 0; i < 90; i++) {
    const gy = WATER_Y + 8 + hash(i * 19) * 250;
    const spread = 26 + (gy - WATER_Y) * 0.55;
    const gx = sunX + (hash(i * 23 + Math.floor(st.t * 2)) - 0.5) * 2 * spread;
    const len = 8 + hash(i * 29) * 30 * (0.4 + (gy - WATER_Y) / 260);
    ctx.strokeStyle = 'rgba(255,226,170,' + (0.16 + hash(i * 31) * 0.4 * (1 - warm * 0.5)) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx - len / 2, gy); ctx.lineTo(gx + len / 2, gy); ctx.stroke();
  }
  // Gentle wave strokes everywhere else
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 70; i++) {
    const wy = WATER_Y + 12 + hash(i * 37) * 285;
    const wx = (hash(i * 41) * W + Math.sin(st.t * 0.6 + i) * 14 + W) % W;
    const len = 16 + hash(i * 43) * 44;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.05 + hash(i * 47) * 0.1) + ')';
    ctx.beginPath();
    ctx.moveTo(wx - len / 2, wy);
    ctx.quadraticCurveTo(wx, wy - 3, wx + len / 2, wy);
    ctx.stroke();
  }

  // Lily pads near the reeds
  for (let i = 0; i < 9; i++) {
    const lx = 330 + hash(i * 53) * 300;
    const ly = WATER_Y + 118 + hash(i * 59) * 150;
    const r = 13 + hash(i * 61) * 15;
    ctx.fillStyle = 'rgba(46,110,72,0.85)';
    ctx.beginPath();
    ctx.ellipse(lx, ly, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(lx, ly);
    ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = '#f6b8d0';
      ctx.beginPath(); ctx.ellipse(lx + 4, ly - 4, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawDockAndFisher(ctx, st);
  drawReeds(ctx, spot, st.t, 1218, 1);
  drawReeds(ctx, spot, st.t, 318, 0.8);
}

function hillLayer(ctx, color, baseY, amp, alpha, seed) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - 8 - (Math.sin(x * 0.006 + seed) * 0.5 + 0.5) * amp - hash(x + seed * 100) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function palm(ctx, x, y, h, lean) {
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 8, y - h * 0.6, x + lean * 18, y - h);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.92 + i * 0.34;
    ctx.beginPath();
    ctx.moveTo(x + lean * 18, y - h);
    ctx.quadraticCurveTo(
      x + lean * 18 + Math.cos(a) * 26, y - h + Math.sin(a) * 22 - 8,
      x + lean * 18 + Math.cos(a) * 44, y - h + Math.sin(a) * 30 + 12);
    ctx.stroke();
  }
}

function drawReeds(ctx, spot, t, baseX, scale) {
  for (let i = 0; i < 16; i++) {
    const x = baseX + (hash(i * 67 + baseX) - 0.5) * 92;
    const h = (86 + hash(i * 71) * 92) * scale;
    const sway = Math.sin(t * 1.1 + i * 1.3) * 5;
    ctx.strokeStyle = spot.reed;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 66 * scale);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y + 66 * scale - h * 0.55, x + sway, WATER_Y + 66 * scale - h);
    ctx.stroke();
    if (i % 3 === 0) { // cattail head
      ctx.fillStyle = '#6e4a2a';
      ctx.beginPath();
      ctx.ellipse(x + sway, WATER_Y + 66 * scale - h + 12, 4.4, 13, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawDockAndFisher(ctx, st) {
  // Dock planks jutting from the left bank
  ctx.fillStyle = '#5d4230';
  ctx.fillRect(0, WATER_Y + 64, 300, 13);
  ctx.fillStyle = '#6e5040';
  for (let i = 0; i < 8; i++) ctx.fillRect(6 + i * 37, WATER_Y + 64, 33, 13);
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(36, WATER_Y + 74, 13, 92);
  ctx.fillRect(238, WATER_Y + 74, 13, 104);
  ctx.fillRect(150, WATER_Y + 74, 11, 80);
  // Bucket and coiled rope: the day's kit
  ctx.fillStyle = '#8c4a3a';
  ctx.beginPath();
  ctx.moveTo(96, WATER_Y + 38); ctx.lineTo(128, WATER_Y + 38);
  ctx.lineTo(123, WATER_Y + 64); ctx.lineTo(101, WATER_Y + 64);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(66, WATER_Y + 60, 17, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(66, WATER_Y + 56, 13, 4.5, 0, 0, Math.PI * 2); ctx.stroke();

  // The fisher: hat, shirt, braced legs — lean follows the fight
  const lean = st.lean || 0;
  const fx = 196, fy = WATER_Y + 64;
  ctx.strokeStyle = '#2c3550';
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx, fy - 52); ctx.lineTo(fx - 20, fy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx, fy - 52); ctx.lineTo(fx + 26, fy); ctx.stroke();
  ctx.strokeStyle = '#c8543a';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(fx, fy - 50);
  ctx.quadraticCurveTo(fx + lean * 10, fy - 88, fx + 6 + lean * 22, fy - 118);
  ctx.stroke();
  const hx = fx + 8 + lean * 24, hy = fy - 134;
  ctx.fillStyle = '#8a5a3a';
  ctx.beginPath(); ctx.arc(hx, hy, 13.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a'; // straw hat
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 8, 25, 6.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 13, 13, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  // Arms to the rod grip
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 8.5;
  const gripX = fx + 34 + lean * 20, gripY = fy - 96;
  ctx.beginPath(); ctx.moveTo(fx + 6 + lean * 20, fy - 112); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 4 + lean * 20, fy - 104); ctx.lineTo(gripX - 14, gripY + 9); ctx.stroke();

  // Rod, bent by charge or tension
  const bend = st.rodBend || 0;
  const tipX = ROD_TIP.x + lean * 16 - bend * 26;
  const tipY = ROD_TIP.y + bend * 34;
  st.rodTipNow = { x: tipX, y: tipY };
  ctx.strokeStyle = '#3d2c20'; ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 16);
  ctx.quadraticCurveTo(gripX + 52, gripY - 66 + bend * 22, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(gripX - 24, gripY + 14);
  ctx.quadraticCurveTo(gripX + 52, gripY - 68 + bend * 22, tipX, tipY - 1);
  ctx.stroke();
  // Reel
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6274';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 3.6, 0, Math.PI * 2); ctx.fill();
}

// The line from rod tip to whatever is on the end of it. Sag tells the truth:
// slack line droops, a loaded line sings straight.
export function drawLine(ctx, st, endX, endY, tension01) {
  const tip = st.rodTipNow || ROD_TIP;
  const sag = (1 - tension01) * 74;
  ctx.strokeStyle = tension01 > 0.85 ? 'rgba(255,240,220,0.95)' : 'rgba(240,248,255,0.8)';
  ctx.lineWidth = tension01 > 0.6 ? 1.9 : 1.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + endX) / 2, Math.max(tip.y, endY) + sag - 30, endX, endY);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = '#f4f0e4';
  ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d83a2e';
  ctx.beginPath(); ctx.arc(0, 0, 8.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-1.6, -19, 3.2, 12);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(0, -20, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // reflection smear
  ctx.fillStyle = 'rgba(216,58,46,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + dip + 13, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawRings(ctx, rings) {
  for (const r of rings) {
    const a = Math.max(0, 1 - r.r / r.max);
    ctx.strokeStyle = r.kind === 'take'
      ? 'rgba(255,236,190,' + (0.9 * a) + ')'
      : 'rgba(255,255,255,' + (0.55 * a) + ')';
    ctx.lineWidth = r.kind === 'take' ? 3.4 : 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (r.kind === 'take') {
      ctx.strokeStyle = 'rgba(255,210,130,' + (0.55 * a) + ')';
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.19, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = 'rgba(240,250,255,' + Math.max(0, Math.min(1, p.life)) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
}

// A fish painted from its species card: girth, fork, markings, snout,
// whiskers, eel. dir = 1 faces right. phase drives the tail beat.
export function drawFish(ctx, sp, x, y, len, dir, phase, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  const h = len * sp.girth;
  const beat = Math.sin(phase) * len * 0.09;

  if (sp.eel) {
    ctx.strokeStyle = sp.body;
    ctx.lineWidth = h * 0.85; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, beat);
    ctx.quadraticCurveTo(-len * 0.15, -beat * 1.6, len * 0.18, beat * 0.6);
    ctx.quadraticCurveTo(len * 0.38, -beat, len * 0.5, 0);
    ctx.stroke();
    ctx.fillStyle = sp.belly;
    ctx.beginPath(); ctx.ellipse(len * 0.46, 2, len * 0.09, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14101f';
    ctx.beginPath(); ctx.arc(len * 0.47, -h * 0.18, Math.max(2, len * 0.028), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  // Tail fin, forked by species
  const tailX = -len * 0.44;
  const fork = sp.fork * h * 0.55;
  ctx.fillStyle = sp.accent;
  ctx.globalAlpha *= 0.92;
  ctx.beginPath();
  ctx.moveTo(tailX + len * 0.06, 0);
  ctx.quadraticCurveTo(tailX - len * 0.16, -h * 0.52 + beat, tailX - len * 0.2, -h * 0.6 + beat);
  ctx.quadraticCurveTo(tailX - len * 0.1, -fork * 0.3 + beat * 0.7, tailX - len * 0.13, beat * 0.7);
  ctx.quadraticCurveTo(tailX - len * 0.1, fork * 0.3 + beat * 0.7, tailX - len * 0.2, h * 0.6 + beat);
  ctx.quadraticCurveTo(tailX - len * 0.16, h * 0.52 + beat, tailX + len * 0.06, 0);
  ctx.fill();
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;

  // Body
  const snout = sp.snout ? len * 0.14 : 0;
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(len * 0.5 + snout, h * 0.06);
    ctx.quadraticCurveTo(len * 0.34, -h * 0.52, -len * 0.05, -h * 0.5);
    ctx.quadraticCurveTo(-len * 0.38, -h * 0.42, tailX, 0);
    ctx.quadraticCurveTo(-len * 0.38, h * 0.42, -len * 0.05, h * 0.5);
    ctx.quadraticCurveTo(len * 0.34, h * 0.5, len * 0.5 + snout, h * 0.06);
    ctx.closePath();
  };
  const grad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.55, sp.body);
  grad.addColorStop(1, sp.belly);
  bodyPath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Markings, clipped to the body
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle = sp.accent;
  if (sp.pattern === 'bands') {
    ctx.globalAlpha *= 0.5;
    for (let i = 0; i < 5; i++) {
      const bx = len * (0.3 - i * 0.17);
      ctx.beginPath();
      ctx.ellipse(bx, 0, len * 0.045, h * 0.58, 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'stripes') {
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(-len * 0.42, -h * (0.34 - i * 0.2), len * 0.92, h * 0.075);
    }
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha *= 0.65;
    for (let i = 0; i < 16; i++) {
      const sx = -len * 0.4 + hash(i * 3 + len) * len * 0.82;
      const sy = (hash(i * 7 + len) - 0.5) * h * 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, len * (0.02 + hash(i * 11) * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Scale sheen along the flank
  ctx.globalAlpha = (alpha === undefined ? 1 : alpha) * 0.35;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, h * 0.08);
  ctx.quadraticCurveTo(0, -h * 0.1, len * 0.42, h * 0.02);
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;

  // Dorsal and pectoral fins
  ctx.fillStyle = sp.accent;
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, -h * 0.46);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.86, len * 0.2, -h * 0.44);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.34, -len * 0.16, -h * 0.46);
  ctx.fill();
  ctx.save();
  ctx.translate(len * 0.2, h * 0.22);
  ctx.rotate(0.7 + Math.sin(phase * 1.4) * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, len * 0.07, len * 0.045, len * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gill curve, eye, mouth
  ctx.strokeStyle = 'rgba(20,26,34,0.45)';
  ctx.lineWidth = Math.max(1.4, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.42, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#10151d';
  ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.16, Math.max(2.4, len * 0.034), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(len * 0.39, -h * 0.19, Math.max(1, len * 0.012), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,34,0.6)';
  ctx.beginPath();
  ctx.moveTo(len * (0.5 + (sp.snout ? 0.14 : 0)), h * 0.08);
  ctx.quadraticCurveTo(len * 0.44, h * 0.16, len * 0.4, h * 0.1);
  ctx.stroke();

  if (sp.whiskers) {
    ctx.strokeStyle = sp.accent;
    ctx.lineWidth = Math.max(1.6, len * 0.018);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, h * 0.1);
      ctx.quadraticCurveTo(len * 0.66, h * (0.1 + s * 0.3), len * 0.8, h * (0.05 + s * 0.52));
      ctx.stroke();
    }
  }
  ctx.restore();
}
