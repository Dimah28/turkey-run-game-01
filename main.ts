// PARDON OR PLATTER — Gobble Run, my own turkey escape game (Node 22, standard
// library only). The game is this directory's game/ folder, plain static files a
// desktop browser loads offline (game/index.html and its ES modules, no library
// and no network request). The player is a turkey with 12 days to survive until
// Thanksgiving: 3 lanes, 5 traps (falling carving knives, fences, hay bales,
// ovens, gravy puddles), 6 power-ups, corn combos up to x8, and a farmer who
// chases from behind on a gap meter — corn pulls the turkey ahead, hits let the
// farmer close in. Survive all 4,800 m and the turkey is pardoned; lose 3 lives
// or let the gap hit zero and it is dinner. Title screen, HUD (score, day,
// distance to the woods, lives, combo, farmer gap), pause, caught and pardoned
// end screens with restart, WebAudio sound effects, keyboard + mouse play, and a
// seeded random farm so ?shot=start|play|end&seed=N replays the same scene.
//
// The program hands the game in: it copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library. Leave vendor/makefun-game.ts as it
// is: the scorer requires dossier.json to be byte for byte what its own copy
// writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Dossier caps, kept in one place so a later change cannot drift from the
// scorer's own gates: at most 4 screenshots, none over 256 KiB; game/ holds at
// most 993 files and 48 MiB in all, no path under game/ over 1000 bytes.
// text_max_bytes is the only cap that shapes the bytes; the rest refuse an
// entry the scorer would refuse.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_CAPS));
