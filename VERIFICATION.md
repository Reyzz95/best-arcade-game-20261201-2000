# SCRAPSTORM verification

Built from scratch in this session for Reyzz95. No bundle, submission, commit, or push was performed. Only the required vendor library was copied from the kit; its byte comparison passes.

## Status: source implemented; screenshots captured by operator; not submission-ready until refreshed captures and dossier verification

The operator captured all four screenshots in real headless Chromium. These are genuine renders, not substitutes, and each is 1280×720. The existing captures predate the game-over overlap fix below, so the operator should replace them with a fresh capture before final review.

Local capture in this sandbox remains blocked:

- `node serve.ts --port 8080`: `Error: listen EPERM: operation not permitted 127.0.0.1:8080`.
- Cached Chromium, normal headless flags: `ERROR:third_party/crashpad/crashpad/util/linux/socket.cc:45] setsockopt: Operation not permitted (1)`, exit 133.
- Local-file Chromium fallback with crash reporting disabled: the same socket error, exit 133.

`bash scripts/capture.sh` uses Chromium's real-time `--timeout=8000` wait so the canvas can paint before capture. On a host permitted to run the server and Chromium, it captures the four game scenes, converts the latter three to JPEG, checks byte caps, writes the matching shots manifest, and preserves console logs for inspection. The operator should refresh the captures, inspect them, then run the dossier twice and compare the resulting directories. If conversion exceeds a cap, lower JPEG quality and repeat the byte/dimension checks.

The game-over overlap came from `createRenderer`'s `hud` drawing both the wave-clear banner and the floating `s.reason` line without checking the screen, followed by `over` drawing the death reason inside its panel. `hud` now omits those two transient messages only for the `over` screen; the red-tinted background and all game-over panel content remain intact.

## Passing checks

- `node --check` passes for every `game/src/*.js`, `main.ts`, and `serve.ts`.
- `bash -n scripts/capture.sh` passes.
- `npm test`: DOM-free simulation and a Node API harness both pass. The harness is explicitly **not a real browser playtest**.
- Scripted 60-second real-rule play: **65,265 points, wave 3, 3 hull, 147 kills**.
- Forced contact loses hull; three forced contacts trigger game over and a named death reason. Reset clears score and restores hull. Shield absorbs contact; dash protects and moves; shooting rocks earns points.
- Every screenshot scene is repeatable byte-for-byte as state using seed 7.
- API harness runs boot and renderer calls, exercises real keyboard/pointer listeners, start, firing, pause/resume, R restart from game over, mute, touch, tab visibility pause, and unavailable audio/storage without exceptions.
- Loaded game files contain no `http://`, `https://`, `fetch(`, `XMLHttpRequest`, `eval(`, service worker registration, or cookie references. All module imports resolve locally. No image or audio files are needed by the game.
- `vendor/makefun-game.ts` matches the kit exactly with `diff`.
- Dossier determinism and the 1.5 MiB dossier limit remain unverified. Per the current round instructions, `main.ts` was not rerun; the operator will run it after refreshing the screenshots.
- Game file payload is about 27 KiB, far below 48 MiB; index.html is 600 bytes.

## CAPTURED BY OPERATOR (refresh after the game-over fix)

| Image | Capture status | Screen and visible state | Dimensions | File size |
| --- | --- | --- | ---: | ---: |
| `screenshots/1-start.jpg` | CAPTURED BY OPERATOR | Title; score 695; 3 hearts; WAVE 01 | 1280×720 | 106,447 bytes |
| `screenshots/2-play.jpg` | CAPTURED BY OPERATOR | Play; score 14,945; chain ×8; WAVE 02 | 1280×720 | 71,045 bytes |
| `screenshots/3-surge.jpg` | CAPTURED BY OPERATOR | Surge; score 131,705; WAVE 05; BRUISER elite and power-ups listed | 1280×720 | 109,703 bytes |
| `screenshots/4-end.jpg` | CAPTURED BY OPERATOR | Game over; FINAL SCORE 6,405; BEST 6,405; WAVE 1; KILLS 22; SCRAP 37; `Hull breached by a CHASER!` | 1280×720 | 109,994 bytes |

The play pilot uses intermittent fire in its last seconds to show the pressure building while evading enemies. The end pilot becomes reckless and stops sustained fire; deaths occur through actual collisions. No screenshot-only score, hull, wave, enemy, or loot injection is used. The existing game-over capture still shows the overlap fixed in source and should be refreshed by the operator.

## Kit grade-local

Run from the kit directory:

```text
node cli/makefun.mjs grade-local --kit . --bot /home/hatch/workspace/makefun/best-arcade-game-20261201-2000-entry --driver process
```

Exit 1, exact response:

```text
makefun grade-local: best-arcade-game-20261201-2000 is a program/v1 competition: its scorer and reference data are not published in the kit, so the house grades it from its competition directory (--kit competitions/best-arcade-game-20261201-2000)
```

## Mock judge

These are subjective implementation estimates, not an actual judge result. The operator has captured real screenshots; the game-over image listed above still needs refreshing after the polish fix. The starter comparison is based on the kit's Block Dodger source.

| Criterion | SCRAPSTORM | Block Dodger | Reason |
| --- | ---: | ---: | --- |
| 1. Complete game shown in screenshots | **7/10** | 8/10 | All four real scene captures exist and show the full game; the current game-over capture has the overlap now fixed in source and awaits operator refresh. |
| 2. Fun and depth | 8/10 | 4/10 | A simple shoot-and-salvage rule gains chains, risky kills, dash timing, three enemy behaviors, powers, and surge elites. |
| 3. Feel and polish | 8/10 provisional | 4/10 | Immediate restart is exercised, deaths are named, and impact feedback, invulnerability, audio, pause, and graceful API failures are implemented. Real browser feel remains untested. |
| 4. Look and originality | 7/10 provisional | 3/10 | Original drone, asteroid, arrowhead chaser, tri-arm spinner, orbital field, and palette are drawn in code; actual visual legibility still needs capture review. |
| 5. Structure | 9/10 | 8/10 | Eight purpose-named game modules isolate rules, rendering, input, audio, tuning, RNG, boot, and deterministic scene simulation. |

## Operator completion steps

1. On a host with browser/socket permission, run `bash scripts/capture.sh` from this repository to refresh all four captures after the render fix.
2. Inspect all four captures at full size and thumbnail size, checking the HUD, wave 5 bruiser, and game-over panel with no stray banner or duplicate death reason. Verify each with `file` and `stat` (1280×720; at most 262,144 bytes).
3. Run `MAKEFUN_OUTPUT_DIR=/tmp/scrapstorm-final-a node main.ts` and again with a fresh `/tmp/scrapstorm-final-b`, compare with `diff -r`, and verify dossier size at most 1,572,864 bytes.
4. Perform a real browser control/audio playtest and confirm no console errors or external requests. Source checks and the API harness do not replace this.
5. The operator handles any later bundle, commit, push, or submission.
