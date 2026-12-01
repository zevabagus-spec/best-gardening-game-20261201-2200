# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zevabagus-spec/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zevabagus-spec/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunpetal Acres** — an original gardening game. Sixteen days, four seasons,
one small garden. You plant seeds in 24 beds, water them so the moisture
carries into tomorrow, and pick what ripens before the year ends.

The depth is in the calendar. Every crop pays off on its own schedule —
Sunpetal in 2 watered days, Moonmelon in 4 — and every season names a star
crop that grows double while it lasts, so the question is never just "what
pays most" but "what pays most *now*". Watered soil stays wet for two days,
a harvested bed stays fertile for the next planting, and a crop left dry for
two days withers and has to be shovelled out. Aphids wander in from day 3
and eat a bed's growth until you shoo them. Each day gives you 16 actions;
spend them well, end the day, and watch the garden grow overnight.

Four original crops, each recognisable at every stage: the yellow Sunpetal,
the orange-shouldered Cinder Carrot, the pale Moonmelon and the icy
Frostberry. All art is canvas vector drawing, all sound is WebAudio synth —
no asset files, no network.

**How it is built.** Plain static files under `game/`, no build step and no
network: `game/index.html` loads ES modules from `game/src/`, one job each —
`config.js` (tuning: crops, seasons, economy), `random.js` (seeded RNG),
`crops.js` (growth stages and rules), `world.js` (plots, coins, energy, the
day cycle, pests), `input.js` (keyboard/mouse), `audio.js` (WebAudio synth),
`render.js` (beds, plants, gardener, HUD, screens), `shots.js`
(deterministic screenshot staging) and `main.js` (the loop and screen flow).
`main.ts` hands the entry in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun
library in `vendor/`. The screenshots are real renders of the game itself,
staged through `shots.json` (`?shot=play&seed=7` and friends), never edited.

## Run it

```sh
node serve.ts   # play at http://localhost:8080 (or open game/index.html via any static server)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in: out/game, out/screenshots, out/dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=pkrtjm47&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
