# Delivery review

The complete game lives in `game/`. `main.ts` packages it and four screenshots into the selected output directory, with the canonical dossier. The final default package was written to `/output`.

## What was built

Twelve hand-authored rooftop routes, three districts, five guard kinds, four limited gadgets, three captain roofs, keyboard and mouse input, climbing, procedural audio, score/time/ghost ledgers, three lives, a selectable roof atlas, pause, retry, caught/game-over screens and a campaign ending. All game source and tooling were authored with apply_patch. No generated source or external game assets are used. The existing vendor library and license retain their original contents.

The eleven modules in `game/src/` separate authored levels, movement, guard behavior, sight, wind, gadgets, audio, illustration, drawing helpers, panels and the game loop. The static HTML needs no build step or network access.

## Observed verification

`node verify.mjs` passed **15 checks** on the final gameplay source. The receipt is `review/verification.json`.

- Authored content counts and captain placement on roofs 4, 8 and 12.
- Repeatable seeded decoration, with a changed-seed negative control.
- Ray intersection hit, miss, parallel and inside cases, including an intentionally obstructed sightline.
- A limp sheet permits sight; its billowing form stops both sight and the cone polygon.
- Audible footsteps, the hound's longer hearing radius, silent movement during gusts/soft socks, and pebble investigation.
- An actual simulated alarm reaches pursuit, then smoke interrupts sight and suspicion decays below the exit threshold.
- Continuous watchman/captain pursuit sounds exactly one alarm. An independent review identified and the final implementation fixes repeated alarm triggering.
- Roof facades stop detection and the displayed cone with the same obstacle list. This fixes the second independent review finding.
- Landing noise measures the actual fall from the jump apex, including a return to the same roof.
- Whistles advance the wind and run out after two uses.
- The real player controller traverses every platform gap on all twelve routes without falling.
- Chrome receives real keyboard events for starting, movement, jumping, crouching, pausing, restarting and all gadgets; mute is exercised.
- The real atlas selects and loads all twelve roofs.
- An actual browser run steals both first-roof deliveries, jumps both gaps, opens the exit and advances to roof 2. No test writes to game state. Its image is `review/real-roof-clear.jpg`.
- Active play continues offline. Zero external requests and zero browser exceptions were observed.

## Screenshot review

All images were captured in this session by Chrome running this game. Explicit `?shot=` modes stage and freeze the same state structures used in play. They are documentary scenarios, not claims that their exact score/positions came from a human run.

The first round was captured and opened at full resolution. Its images remain in `review/round-one/`. Inspection found a tank stopping a cone before its sheet, an outward-facing lantern and an oversized final ledger concealing the captain. The layout and presentation were corrected, then all four images were recaptured and opened. Final captures were made again after the gameplay regression fixes.

| Screenshot | Dimensions | Bytes | Observed verdict |
| --- | --- | ---: | --- |
| `1-cover.jpg` | 1280 × 720 | 183518 | Two huge billowing sheets visibly cut two amber cones; large teal courier crouches at the chimney; bell and glowing exit visible; wind, eye and YOUR CALL readable. |
| `2-lantern-lure.jpg` | 1280 × 720 | 182024 | Blue hour, lantern and hound, two investigation markers, dashed pebble trajectory and sneaking courier visible. |
| `3-smoke-recovery.jpg` | 1280 × 720 | 188652 | Red 93% eye, smoke around the courier, clipped red cone, pursuit intent and recovery explanation visible. |
| `4-daybreak-ledger.jpg` | 1280 × 720 | 183840 | Final captain and courier beside the exit, itemized ghost ledger and all twelve map cards visible; map strip fits above the control bar. |

Each is a JPEG below 262144 bytes; filename order makes `1-cover.jpg` the cover. The cover was also rendered and opened at 768 × 432 in `review/cover-at-768.jpg`. The main choices, actors, sheets, cones, exit and HUD remain clear. The smallest footer caption is secondary decoration and becomes small at this scale.

Additional actual game captures in `review/` show the start screen, map, pause, caught screen, game-over and campaign win. The independent reviewer opened all four submission images and passed side view, cover, player/guard/exit readability, visible laundry interruption, lure, smoke recovery and final captain/ghost/map presentation.

## Deterministic output

Two separate packaging runs targeted `/tmp/laundry-wind-build-a` and `/tmp/laundry-wind-build-b`. A recursive diff produced no differences. Both canonical dossier files have SHA-256:

`f2e817dbb250317e3988d43dbd70f037373ef6497c30ed6af1ba630ff6fa5cc7`

The final package was also built into `/output`. Every newly authored file is mode 0644. Existing protected files were preserved; their SHA-256 hashes remain:

- `vendor/makefun-game.ts`: `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
- `LICENSE`: `babfa6d8ce941605e507993e42790165d6c98c48365eedbdcdd5350ed6e0ed55`

## Limits of the evidence

Procedural audio was exercised in a real Chrome AudioContext, but nobody has listened to it. All twelve routes were traversed with the real physics and selected through the real UI; the full twelve-roof stealth campaign has not received an independent human balance playtest. Desktop keyboard/mouse is the intended target; no phone or gamepad support is claimed.

## Play

Inside `entry/`, run `node serve.ts`, open `http://localhost:8080` in desktop Chrome and press Enter. A/D moves, Space jumps, S crouches, Shift sneaks, W climbs and E takes loot or opens an exit. Mouse/J throws pebbles, F smokes, G calls a gust, H equips soft socks, M opens the atlas, P/Esc pauses, R retries and V mutes. Collect all deliveries, break sight until the eye drains, then leave through the green window.
