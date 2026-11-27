# turkey-escape-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/hmnk0311/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/hmnk0311/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run** — a complete side-scrolling turkey escape game in static files: you are the turkey, Farmer Brown is right behind you with a carving fork, and the Freedom Gate is 1,200 m away. Auto-run through 3 zones (Barnyard Dawn, Cornfield Rows, Pinewood Edge), jump the flaming ovens, hay bales and KEEP OUT fences, duck the flying carving knives, smash hay with a dash, and eat corn to keep your lead — the farmer's gap meter drains every second and collapses when you stumble, so a sloppy run ends caught, and three hits end it on the table. HUD shows score, distance with a progress bar, lives, corn and the farmer meter at all times; title, caught and escaped end screens with restart; every sound is synthesized live, and there are no image or audio assets.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Hand the entry in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies `game/` and `screenshots/` to the output and writes `dossier.json`.

Controls: Space / W / ↑ jump (twice for a double jump) · ↓ / S duck · Shift / J dash · click jump, double-click dash · P pause · M sound · Enter / R restart.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
