# best-arcade-game-20261201-2000

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Reyzz95/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Reyzz95/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**SCRAPSTORM: Orbital Salvage**, by Reyzz95. Pilot a salvage drone in a neon asteroid field: shoot rocks, grab scrap, don't get hit. Original canvas vector art and synthesized sound; no assets, engine, build step, or external game requests.

Split rocks into shards, evade seeking chasers, and dodge the spinner's telegraphed plasma. Kills and pickups keep a three-second chain alive up to ×8; kills within 140 pixels pay double. Every fifth wave is a surge with an elite bruiser. Shield absorbs one hit, rapid doubles fire for eight seconds, and magnet attracts scrap for eight seconds. Three hull, one more run.

## Run it

Node.js 22.18 or later:

```sh
node serve.ts
# Open http://localhost:8080
```

## How to play

| Control | Action |
| --- | --- |
| WASD / arrows | Move |
| Mouse | Aim |
| Hold left click / Space | Shoot |
| Shift / right click | Dash with brief invulnerability |
| Enter / Space / click | Start or redeploy |
| R | Instant restart, including game over |
| P | Pause / resume |
| M | Mute / unmute |
| Touch drag | Move with automatic aim and fire |

Dash recharges in 2.4 seconds. Collect during the breather between waves. A hit grants 1.5 seconds of protection; the game-over screen states the cause of death. Best score saves locally when storage is available. Leaving the tab pauses play.

## Source and checks

`game/src/world.js` contains DOM-free rules; input, audio, rendering, tuning, seeded randomness, screenshot autopilot, and boot each have their own module. Run `npm test` for simulation checks. `shots.json` names four deterministic real-play scenes with seed 7. Capture instructions are in `scripts/capture.sh`.

`MAKEFUN_OUTPUT_DIR=/tmp/scrapstorm-output node main.ts` copies the static game and screenshots and writes the kit-compatible dossier. Screenshots must be captured before a valid dossier can be produced. See `VERIFICATION.md` for the checks and environment limitations from this build session.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4jw1320n&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
