// The lagoon's cast of characters: six fishing spots and eighteen species.
// A species only shows where its spots, tide and depth all line up, so moving
// spots and waiting for the tide genuinely changes what can bite.

export const SPOTS = [
  { id: 'lagoon', name: 'First Light Lagoon', unlockDay: 1, hue: 0,
    blurb: 'Still dawn water over pale sand. Jacks cruise the drop-off.',
    sky: ['#2e4a7a', '#e88a5a', '#ffd9a0'], water: ['#f2a56b', '#2e7d8c', '#123f52'],
    hill: '#274b5e', reed: '#3d6b4f' },
  { id: 'reed', name: 'Reed Channel', unlockDay: 1, hue: 1,
    blurb: 'A narrow green lane. Small fish sip, big ones ambush.',
    sky: ['#7ec8e3', '#cdeffd', '#fff3cf'], water: ['#9fd8c9', '#2f9e8f', '#14555c'],
    hill: '#3a7d5d', reed: '#2e7d4f' },
  { id: 'mangrove', name: 'Mangrove Bend', unlockDay: 2, hue: 2,
    blurb: 'Roots, shade and snags. Heavy fish hold tight to the bank.',
    sky: ['#5a7d9e', '#a8c8b8', '#f2e2b8'], water: ['#8fb89a', '#35705e', '#173f38'],
    hill: '#2c5741', reed: '#25543c' },
  { id: 'sandbar', name: 'Sandbar Shelf', unlockDay: 2, hue: 3,
    blurb: 'Bright flats where rays of sun pick out silver backs.',
    sky: ['#4aa3df', '#aee3ff', '#fff8dc'], water: ['#bfe8d8', '#3fb3a9', '#1a6b7a'],
    hill: '#5d8a6b', reed: '#4a8a5f' },
  { id: 'pool', name: 'The Deep Pool', unlockDay: 3, hue: 4,
    blurb: 'Dark, slow and deep. Whatever lives here is old.',
    sky: ['#3a4a7a', '#8a7ab8', '#e8b8c8'], water: ['#7a8ab8', '#2e4a7d', '#101f3d'],
    hill: '#2a3555', reed: '#33456b' },
  { id: 'pier', name: 'Market Pier', unlockDay: 3, hue: 5,
    blurb: 'Lanterns, crates and bold fish that steal bait for sport.',
    sky: ['#4a3a6e', '#c86a7a', '#ffb37a'], water: ['#e89a7a', '#4a5d8c', '#1c2a4d'],
    hill: '#3d3355', reed: '#4d446b' },
];

// depth: 0 shallow, 1 mid, 2 deep. pattern drives the painted markings.
export const SPECIES = [
  { name: 'Copper Mangrove Jack', spots: ['lagoon', 'mangrove'], tides: [0, 1, 4], depth: 1, w: 10, kg: [0.8, 3.4], price: 42, body: '#c46a3a', belly: '#f2c894', accent: '#7a3a1e', pattern: 'bands', girth: 0.42, fork: 0.7 },
  { name: 'Dawn Tilapia', spots: ['lagoon', 'reed'], tides: [0, 1, 2], depth: 0, w: 16, kg: [0.3, 1.2], price: 18, body: '#8a9a5b', belly: '#e8e4b8', accent: '#5d6b3a', pattern: 'bands', girth: 0.52, fork: 0.3 },
  { name: 'Silver Threadfin', spots: ['lagoon', 'sandbar'], tides: [1, 2], depth: 1, w: 12, kg: [0.5, 2.0], price: 30, body: '#b8c8cc', belly: '#f4f8f4', accent: '#e8b84a', pattern: 'plain', girth: 0.34, fork: 0.9 },
  { name: 'Reed Perch', spots: ['reed', 'mangrove'], tides: [0, 2, 3], depth: 0, w: 15, kg: [0.2, 0.9], price: 16, body: '#d8a84a', belly: '#f8ecc8', accent: '#8a5a1e', pattern: 'stripes', girth: 0.48, fork: 0.4 },
  { name: 'Glass Minnow Shoal', spots: ['reed', 'pier'], tides: [1, 2, 3], depth: 0, w: 14, kg: [0.1, 0.4], price: 9, body: '#cfe4e8', belly: '#ffffff', accent: '#7ab8c8', pattern: 'plain', girth: 0.28, fork: 0.8 },
  { name: 'Mudskipper King', spots: ['mangrove', 'reed'], tides: [3, 4], depth: 0, w: 6, kg: [0.4, 1.1], price: 38, body: '#7a6a4a', belly: '#d8c8a0', accent: '#3d3222', pattern: 'spots', girth: 0.4, fork: 0.2 },
  { name: 'Root Catfish', spots: ['mangrove', 'pool'], tides: [3, 4, 0], depth: 2, w: 9, kg: [1.2, 4.6], price: 34, body: '#5d5a6e', belly: '#b8b4c4', accent: '#2e2c3d', pattern: 'plain', girth: 0.44, fork: 0.5, whiskers: true },
  { name: 'Golden Croaker', spots: ['sandbar', 'lagoon'], tides: [2, 3], depth: 1, w: 11, kg: [0.6, 2.4], price: 36, body: '#e0aa3e', belly: '#fbeec0', accent: '#a8741e', pattern: 'stripes', girth: 0.4, fork: 0.6 },
  { name: 'Sandbar Whiting', spots: ['sandbar', 'reed'], tides: [1, 2, 3], depth: 0, w: 14, kg: [0.2, 0.8], price: 15, body: '#d8d2b8', belly: '#fbf8ec', accent: '#a89a72', pattern: 'plain', girth: 0.3, fork: 0.7 },
  { name: 'Bluefin Trevally', spots: ['sandbar', 'pool'], tides: [1, 2], depth: 2, w: 7, kg: [1.5, 5.2], price: 55, body: '#3a7ab8', belly: '#cfe8f4', accent: '#1e4a7a', pattern: 'spots', girth: 0.46, fork: 1 },
  { name: 'Lantern Puffer', spots: ['pier', 'lagoon'], tides: [4, 0], depth: 1, w: 5, kg: [0.3, 0.9], price: 48, body: '#e8c85a', belly: '#fdf3cf', accent: '#b8862e', pattern: 'spots', girth: 0.72, fork: 0.2 },
  { name: 'Pier Barracuda', spots: ['pier', 'sandbar'], tides: [0, 1, 4], depth: 1, w: 8, kg: [0.9, 3.8], price: 44, body: '#6e8a94', belly: '#e4eef0', accent: '#33474f', pattern: 'bands', girth: 0.26, fork: 0.9, snout: true },
  { name: 'Old Pool Grouper', spots: ['pool', 'mangrove'], tides: [2, 4], depth: 2, w: 5, kg: [2.2, 7.5], price: 62, body: '#8a5a4a', belly: '#e0c4a8', accent: '#4d2e22', pattern: 'spots', girth: 0.55, fork: 0.3 },
  { name: 'Moon-Eye Herring', spots: ['pool', 'pier'], tides: [4, 0], depth: 1, w: 10, kg: [0.2, 0.7], price: 22, body: '#a8bcd8', belly: '#f0f4fb', accent: '#5d7aa8', pattern: 'plain', girth: 0.36, fork: 0.8 },
  { name: 'Ember Snapper', spots: ['lagoon', 'pool'], tides: [0, 4], depth: 2, w: 7, kg: [0.7, 2.9], price: 52, body: '#d85a3a', belly: '#fbd9b8', accent: '#8c2e1a', pattern: 'stripes', girth: 0.44, fork: 0.6 },
  { name: 'Velvet Eel', spots: ['mangrove', 'pool'], tides: [3, 4], depth: 2, w: 6, kg: [0.5, 1.8], price: 46, body: '#4a3d5e', belly: '#9a8ab8', accent: '#241c33', pattern: 'plain', girth: 0.2, fork: 0.1, eel: true },
  { name: 'Crown Mackerel', spots: ['sandbar', 'pier'], tides: [1, 2, 3], depth: 2, w: 8, kg: [0.8, 3.0], price: 50, body: '#2e8a7d', belly: '#d8f0e8', accent: '#14554c', pattern: 'stripes', girth: 0.32, fork: 1, snout: true },
  { name: 'First-Light Koi', spots: ['lagoon'], tides: [0], depth: 1, w: 2, kg: [1.0, 2.6], price: 140, body: '#f4ead8', belly: '#fffaf0', accent: '#e05a2e', pattern: 'spots', girth: 0.46, fork: 0.5 },
];

export const GEAR = {
  rod: [
    { name: 'Bamboo Rod', price: 0, cast: 1.0, note: 'casts to the mid-water' },
    { name: 'Glass Rod', price: 120, cast: 1.22, note: '+22% cast — reaches deep water' },
    { name: 'Carbon Rod', price: 340, cast: 1.45, note: '+45% cast — the far drop-off' },
  ],
  line: [
    { name: 'Cotton Line', price: 0, safe: 62, note: 'snaps if you bully it' },
    { name: 'Braided Line', price: 100, safe: 76, note: 'a wider green on the meter' },
    { name: 'Silksteel Line', price: 300, safe: 90, note: 'lean on big fish safely' },
  ],
  lure: [
    { name: 'Earthworm', price: 0, rare: 1.0, note: 'honest bait for honest fish' },
    { name: 'Shrimp Spoon', price: 90, rare: 1.6, note: 'flash draws the pricier mouths' },
    { name: 'Golden Moth', price: 280, rare: 2.4, note: 'legends rise for this' },
  ],
};

// Pick what is actually down there: spot, tide and cast depth all vote,
// the lure quietly weights the rare and valuable end of the list.
export function pickSpecies(spotId, tideIdx, depth, lureTier, rand) {
  const pool = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotId)) continue;
    let w = sp.w;
    if (sp.tides.includes(tideIdx)) w *= 2.4; else w *= 0.25;
    const dd = Math.abs(sp.depth - depth);
    w *= dd === 0 ? 2.6 : dd === 1 ? 0.7 : 0.12;
    if (sp.price >= 44) w *= GEAR.lure[lureTier].rare;
    pool.push([sp, w]);
  }
  let total = pool.reduce((s, p) => s + p[1], 0);
  let roll = rand() * total;
  for (const [sp, w] of pool) { roll -= w; if (roll <= 0) return sp; }
  return pool[pool.length - 1][0];
}

export function rollCatch(sp, rand) {
  const t = Math.pow(rand(), 1.35); // big ones are rare, as they should be
  const kg = sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
  const grade = t > 0.86 ? 'Trophy' : t > 0.6 ? 'Fine' : t > 0.3 ? 'Good' : 'Small';
  const value = Math.max(2, Math.round(kg * sp.price * (grade === 'Trophy' ? 1.5 : 1)));
  return { species: sp, kg: Math.round(kg * 10) / 10, value, grade };
}
