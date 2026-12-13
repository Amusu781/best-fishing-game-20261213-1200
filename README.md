# First Light Lagoon — Read the Rings, Set the Hook: 6 Spots, 18 Species, 5 Tides, 1 Market Bell

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Amusu781/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Amusu781/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A dawn-to-dusk fishing game on a painted lagoon. Cast into shallow, mid or deep
water across **6 spots** (First Light Lagoon, Reed Channel, Mangrove Bend,
Sandbar Shelf, The Deep Pool, Market Pier — new water unlocks day by day), where
**18 species** feed only when spot, **tide** (5 a day: Dawn Slack, Flood Rise,
High Water, Ebb Run, Dusk Still) and cast depth line up.

The heart of it is **reading the rings**: nibbles are liars — small rings, a
timid bobber dip — and striking at one spooks the fish. Wait for the **deep
ring**, when the bobber plunges, and strike in that instant. Then work the
tension meter: reel in bursts, ease off when the fish runs (it telegraphs
first), never let the line go slack, and never bully it into the red.

Every catch is counted and written into the catch log with species, grade,
weight and worth. Fill the day's quota before the **market bell** at dusk, sell
the basket, and spend coins on gear that changes how you fish: rods that cast
farther into deep water, lines with a wider green on the tension meter, lures
that draw rarer mouths. Quotas rise each day — or press **F** and fish free,
no quota, every spot open.

## How to play

- **Hold** mouse / SPACE to charge the cast, **release** to throw. Farther is deeper.
- **Wait** through the nibbles. **Click / SPACE** the instant the deep ring shows.
- **Hold** to reel, **release** to ease off during a run. Keep tension in the green.
- **1–6** change spot · **B** ring the market bell early · **F** free fishing · **M** mute.
- All sounds are synthesised in code (WebAudio); there are no audio files.

## Run it

The game is static files with no build step and no network requests. Serve the
`game/` folder with any static HTTP server and open it in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

`index.html?shot=1..4` freezes four real mid-game moments (the fight, the
nibble, the market bell, the landed trophy) through the game's own renderer —
that is how the screenshots in `screenshots/` were taken.

To hand the entry in (copies `game/` and `screenshots/` to the output directory
and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/fish-species.js` — 6 spots, 18 species, gear tiers, what bites where
- `game/src/tide-clock.js` — the day, the 5 tides, quotas
- `game/src/cast-and-reel.js` — bite scripts (nibble vs deep ring), the tension fight
- `game/src/market-log.js` — catch log, basket, selling, the gear stall
- `game/src/render-water.js` — painted sky/water, dock, fisher, species-true fish
- `game/src/render-ui.js` — HUD, log panel, tension meter, market, species card
- `game/src/input.js` — mouse + keyboard, one surface
- `game/src/audio.js` — synthesised lagoon sounds
- `game/src/main.js` — the day loop and screenshot staging

<sub>Entered on [make.fun](https://make.fun/?ref=8a2dzbnc&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
