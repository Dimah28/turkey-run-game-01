# Pardon or Platter — Gobble Run: 3 lanes, 5 traps, 6 power-ups, 12 days to Thanksgiving

[![Rank](https://make.fun/badge/turkey-run-game-01/Dimah28/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Dimah28/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Turkey Run Game](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**A turkey has 12 days to escape becoming Thanksgiving dinner. The farmer is right behind it.**

Run 4,800 metres through the farm across 12 days — survive them all and the turkey gets **pardoned**; get caught and it's **on the platter**.

## How it plays

- **3 lanes** — switch with ↑ / ↓ or W / S (or move the mouse), **jump** with Space / click, **dash** with Shift, **pause** with P
- **5 traps** — falling carving knives (telegraphed by their shadow), fences, hay bales, ovens, gravy puddles that slow the escape
- **6 power-ups** — Feather Shield (blocks one hit), Gravy Speed, Pardon Ticket (farmer falls 25 back), Corn Magnet, Extra Life, Slow-Mo
- **Corn combo up to x8** — chained corn multiplies the score and pulls the turkey ahead of the farmer
- **The farmer gap meter** — every hit lets the farmer close in; clean running and corn pull away. Gap zero = caught
- **12 days, rising speed** — a new trap joins the farm as the days pass; the sky warms as Thanksgiving approaches
- HUD with score, day, distance to the woods, lives, combo and farmer gap; title, pause, caught and pardoned end screens; WebAudio sound effects; best score saved locally

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly — the game runs from static files with no network request. `?seed=N` fixes the farm's random pattern; `?shot=start|play|end&seed=N` stages one scene for a screenshot.

The program at `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Play-tested headlessly with a bot: a careful player reaches day 4 (~1,300 m) and beyond; deaths come from real mistakes (a knife landing mid-jump, a walled-in lane), not from unseen hazards.

## Entry

Built for the [turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01) on [make.fun](https://make.fun/?ref=6kzxz8b0&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01).
