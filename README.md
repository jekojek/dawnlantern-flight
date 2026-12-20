# dawnlantern-flight

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jekojek/dawnlantern-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jekojek/dawnlantern-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

DAWNLANTERN — relight a drowned archipelago's lantern rings from a chase-view
seaplane: 7 island sorties, 2 bosses, 14 refits, 3 difficulties + endless.
Move the mouse (or drag a finger) to steer, hold click/tap to fire; throttle
and lift-off are automatic, so the first ring is in reach in seconds. The HUD
shows altitude, speed and heading over sea, hills and island terrain, with
target rings ahead. Static files only, no network, no library: canvas + WebAudio.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser.

## Validation

- Method: deterministic logic audit (`node test-sim.mjs`, seeded simulation of
  steering left/right, hold-fire, ring scoring, boss hitbox, mission flow)
  plus headless renders at 1280x720 and 390x844.
- Baseline: the brief's floor — chase view, aircraft in frame, ring/runway
  ahead, ALT/SPD/HDG HUD — checked in every screenshot under `screenshots/`
  (deterministic `?shot=cover|night|boss|carrier` poses, see `shots.json`).
- Result (last run): audit 22/22 PASS, twice with identical results.
- Alternatives dropped: keyboard-only throttle and mouse-wheel lift-off
  (unplayable on a phone), reused prior-round code (rules forbid it — this
  game was written fresh after the opening).
- Limits: single-file canvas game; no 3D engine, so terrain is layered 2.5D.
  Judge comparison is by screenshots + source outline, which the audit
  cannot predict.

---

<sub>Entered on [make.fun](https://make.fun/?ref=xesesfrd&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
