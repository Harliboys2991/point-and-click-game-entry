# The Clockwork Conservatory — a point-and-click mystery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Harliboys2991/point-and-click-game-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Harliboys2991/point-and-click-game-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Mira the astronomer returns to a glasshouse where dawn stopped a hundred
years ago. Pell, the brass gardener, remembers where everything sleeps:
an amber lens in a silver vine, a teal lens in a moonflower, a violet
lens in the flooded archive. Recover all three, wind the mainspring,
align the orrery rings — star, moon, shell — and choose whether the
conservatory meets the morning or keeps its gentle night.

An entry for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Play

Open `game/index.html` in a desktop browser — it plays offline from its
own files with no network requests. Or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

## Controls

- **Mouse** — click hotspots to walk, examine, talk and use; hover names
  what answers back
- **Verbs** — Walk / Look / Talk / Use, plus an inventory strip: click an
  object to select it, click a hotspot to use it, click another object
  to combine them, double-click to examine
- **Keyboard** — Tab cycles hotspots, Enter activates, arrows/WASD walk,
  J journal, H hint, M sound, Esc pause

## What is inside

- Five painted scenes drawn in code: the clockwork conservatory, the
  flooded archive, the moonpool greenhouse, the gear room, and the
  rooftop observatory — fireflies, animated water, turning gears,
  swaying plants and a held constellation
- A walk-to heroine with a walk cycle, an NPC who remembers what you
  did (water his seedlings and he writes it in gold ink), dialogue
  choices, and wrong-action lines that never soft-lock
- A chained puzzle set solved from the story: shears and vine,
  moonwater and moonflower, a tide-chart symbol drawer, a lens cloth
  combination, a red–gold–blue valve order, a mainspring crank, and a
  ring-alignment finale with two endings and a grade
- Journal with objectives and progressive hints, three hidden brass
  moths, save/load, pause, and synthesised WebAudio only — no audio
  files, no libraries, no network

## How it works

Plain canvas and ES modules under `game/src/`, one clear job per file:
`config.js` (stage and items), `story.js` (scenes, hotspots, hints),
`art.js` (painted scenes and characters), `audio.js` (synthesised
sound), `shots.js` (screenshot staging), `main.js` (engine and puzzle
rules). `main.ts` (Node 22) copies `game/` and `screenshots/` to the
output directory and writes the judge's `dossier.json` with the vendored
make.fun library:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
