// Every sound is synthesised here — no audio files. A soft lagoon bed of
// filtered noise, plus small instruments for cast, bite, reel and the bell.

let ctx = null;
let master = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWaterBed();
  } catch (e) { ctx = null; }
}

function startWaterBed() {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 2.6; }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filt = ctx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.055;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
  const lfoG = ctx.createGain(); lfoG.gain.value = 0.025;
  lfo.connect(lfoG); lfoG.connect(g.gain);
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start(); lfo.start();
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime;
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function splash(vol, dur) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = 900; filt.Q.value = 0.7;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start();
}

export const sfx = {
  cast() { tone(520, 0.28, 'sine', 0.05, 180); },
  plop() { splash(0.16, 0.18); tone(210, 0.14, 'sine', 0.08, 90); },
  nibble() { tone(880, 0.07, 'triangle', 0.05); },
  take() { splash(0.3, 0.3); tone(340, 0.2, 'triangle', 0.12, 660); },
  strike() { tone(720, 0.16, 'triangle', 0.1, 1180); },
  reelTick() { tone(1500 + Math.random() * 500, 0.03, 'square', 0.012); },
  run() { splash(0.2, 0.35); },
  snap() { tone(1400, 0.12, 'sawtooth', 0.1, 200); },
  landed() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.11), i * 95)); splash(0.22, 0.4); },
  coin() { tone(1320, 0.1, 'triangle', 0.08); setTimeout(() => tone(1760, 0.22, 'triangle', 0.08), 70); },
  bell() { tone(659, 1.4, 'sine', 0.16); tone(988, 1.1, 'sine', 0.07); setTimeout(() => tone(659, 1.6, 'sine', 0.14), 420); },
  deny() { tone(196, 0.22, 'triangle', 0.09, 147); },
};
