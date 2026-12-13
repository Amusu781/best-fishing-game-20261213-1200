// First Light Lagoon — read the rings, set the hook.
// 6 spots, 18 species, 5 tides, 1 market bell.
//
// This program hands the game in. The game itself is plain static files in
// game/ (index.html plus ES modules under game/src/, no library, no network,
// every sound synthesised in code). Here we copy game/ and screenshots/ from
// beside this file into the output directory and write dossier.json with the
// kit's buildDossier, so the judge reads exactly what was built.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play locally, serve game/ with any static server and open index.html.
// Screenshot staging lives in the game itself: index.html?shot=1..4 freezes
// four real mid-game moments (fight, nibble, market bell, landed trophy)
// through the same state and renderer a player sees.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Paths resolve from this script's own location, never the working directory.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear only the output's contents; the directory itself stays put, so a
// mounted /output keeps its identity and permissions across runs.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most 4 screenshots of 256 KiB each, at most 993
// entries and 48 MiB under game/, no game path over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Nothing time- or random-derived is written, so two runs over the same
// tree produce byte-identical output.
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('First Light Lagoon handed in: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
