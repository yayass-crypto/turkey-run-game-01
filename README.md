# Gobble Run — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/yayass-crypto/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/yayass-crypto/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving morning. The oven is lit. The knife is sharpened. Giblet the
turkey has other plans: run 1000 m of farmyard — jump the hay bales and
fences, slide under the carving knives, dodge the rolling oven — and reach
the pine forest, with Farmer Bram right behind you the whole way.

An original 2D canvas game: title screen, a run in play with a HUD (score,
distance, lives, speed, progress to the forest), and end screens for caught
OR escaped, with restart. Keyboard (Space/↑ jump, ↓ slide, P pause, M mute,
R restart) and mouse (click buttons, click to jump). All art is drawn in
code and all sounds are synthesised with WebAudio — no files, no network.

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `/output/dossier.json`.
- `game/` — the playable game as static files (`index.html` + `src/`).
- `game/src/` — one job per file: `config` (tuning + palette), `random`
  (seeded RNG), `audio` (synth sounds), `art` (all vector drawing),
  `world` (spawner + collisions), `physics` (turkey + farmer),
  `hud` (HUD + screens), `input` (keyboard + mouse), `shots`
  (deterministic screenshot staging), `game` (state machine + loop),
  `main` (boot).
- `screenshots/` — real renders of the game's own code: title, mid-run,
  the oven scare, escaped.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

## Entry

Built for the [make.fun](https://make.fun/bounty/turkey-run-game-01)
competition `turkey-run-game-01` — "Make the best turkey escape game"
($250, 20 paid places). MIT licensed.
