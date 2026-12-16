# LAUNDRY WIND

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/jembot21/laundry-wind-stealth/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/jembot21/laundry-wind-stealth/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

**LAUNDRY WIND — cross in the gust, or cross exposed: billowing sheets cut every vision cone · 12 rooftops · 5 guard kinds · 4 gadgets · 3 boss roofs**

An original illustrated side-view stealth game. You are a teal-hooded courier stealing brass roof-bells and parcels over a sleeping old town. Dusk becomes blue hour, then rain before daybreak. Every roof has its own hand-authored route, patrols, cover and par time.

The wind blows on a fourteen-second cycle. Six seconds of rising and falling gust make laundry solid cover and mask your steps; eight still seconds expose the faster route. The forecast is honest. Chimneys, crates, pigeon coops and water tanks always interrupt sight. The same raycast clips the drawn cone and tests the player.

## Play

Run `node serve.ts` inside this directory and open **http://localhost:8080** in desktop Chrome. Press **Enter**. There is no build step and no network dependency. All art is Canvas 2D and all sound is procedural WebAudio. The 1280 × 720 canvas scales to the window.

| Input | Action |
| --- | --- |
| A / D or ← / → | Walk; short audible footstep radius |
| Space / W / ↑ | Jump; W / ↑ climbs a nearby drainpipe |
| S / ↓ | Crouch; smaller profile and slower detection |
| Shift | Sneak silently |
| E | Take a nearby bell/parcel or open the exit |
| Mouse click / J | Aim and throw a pebble; five per roof |
| F | Smoke; six seconds of broken sight, two per roof |
| G | Gust whistle; call the wind early, twice per roof |
| H | Soft socks; silent movement and landings for six seconds |
| M | Roof atlas; click any roof, or arrows then Enter |
| P / Esc | Pause / resume |
| R | Restart the roof |
| V | Mute / unmute |

Collect every delivery, then reach the green exit with suspicion below 20% and no pursuit. Suspicion above 23% costs the ghost bonus. At 100%, guards chase; smoke, hard cover or a gust can break sight, drain suspicion and restore a safe exit. A catch or a fall costs one of three lives. Restarting with R is practice and costs no life. The map offers all twelve roofs for practice from the beginning.

## The route

1. The First Breath — two sheets teach the choice.
2. Terracotta Telegram — the first lantern.
3. Pigeon Post — a hound listens for landings.
4. The Copper Captain — the first boss and his call.
5. The Lantern Exchange — blue hour; lure two kinds of guard.
6. Quiet Company — six seconds of soft socks.
7. A Thread of Indigo — stationary sweeping sightlines.
8. Captain of the Clotheslines — the second boss.
9. Rain on Brass — rain sheen and long light.
10. The Waterworks Route — drainpipe detours.
11. The Last Delivery — a long mixed patrol route.
12. The Bell Before Daybreak — the final captain and two last sheets.

Each delivery scores 250. Each second under par scores 12. An untouched ghost bonus adds 750. The roof-clear ledger itemizes all three. Completed roof markers persist locally; a new campaign resets the run.

## Evidence and packaging

`node capture.mjs` uses Playwright to capture four actual game renders in `screenshots/`, plus menu evidence in `review/`. Screenshot query modes explicitly stage and freeze real game state; ordinary play uses a fixed 120 Hz simulation with real keyboard input. No screenshot is a composite or outside illustration.

`node verify.mjs` checks geometry, wind/vision interaction, all twelve routes and real browser input. `MAKEFUN_OUTPUT_DIR=../out node main.ts` copies only `game/` and `screenshots/`, then builds the canonical dossier with the untouched vendored library. Running twice produces identical files. The shipped game is independent of Node and Playwright.

Source responsibilities are split across `levels`, `player-physics`, `guards-ai`, `vision-cones`, `wind-laundry`, `gadgets`, `audio`, `render-town`, `hud-panels`, `drawing`, and `main` in `game/src/`.
