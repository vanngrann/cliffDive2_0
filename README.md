# Doodle Cliff Dive

A hand-drawn, notebook-doodle style cliff diving game for the browser. No build step and no dependencies: just open `index.html`.

## How to play

1. Click **DIVE**, then pick a dud or gorl diver.
2. A card shows the dive: number of spins, entry (feet first or head first), spin direction, and the score you need to pass.
3. **Hold SPACE** (or tap and hold on mobile) to jump and tuck. The longer you hold, the faster you spin, up to a top speed.
4. **Let go** to stretch out. The spin keeps going for a moment, then slows down.
5. Hit the water stretched out at the right angle. Four judges score you from 1 to 10.
6. Reach the pass score to move up to a taller cliff. You get **3 tries** per height, then it's game over.
7. A perfect 40 earns a **+10 bonus**.

Keys: `Space` to dive/spin/continue, `← →` to pick a diver, `T` for the trophy case, `R` to restart.

## Features

- **Achievements:** 24 to unlock (dive counts, heights like 100 m and 200 m, perfect dives, flops, cannonballs, streaks and more). They pop up as you earn them and are listed in the trophy case, which opens from the start screen, the game-over card or `T`. Unlocks and lifetime dive count are saved in the browser.
- **Time of day:** every 10 dives in a run the light changes, from daytime to afternoon, evening (moon and stars) and morning, then back to daytime.
- **Spins match the height:** a card never asks for more than about 70% of the spins that are possible from that cliff.
- **Splashes and phrases:** each kind of landing has its own splash (needle jet, crown, column, dome, flat sheet, bubbles) and its own set of phrases ("NICE!", "GG!", "YIKES!", "OOF!", "SPLAT!" and more).

## Project structure

```
doodle-cliff-dive/
├── index.html          Page shell: loads fonts, stylesheet and scripts
├── css/
│   └── style.css       Full-screen canvas and page styles
└── js/                 Plain scripts, loaded in this order:
    ├── config.js       Canvas setup, sizing, colours, fonts
    ├── doodle.js       Hand-drawn helpers (wobbly lines, circles, text, paper cards)
    ├── figure.js       Stick-figure poses and drawing (incl. long hair)
    ├── levels.js       Cliff heights, spin limits per height, pass scores, cliff shapes
    ├── state.js        Tuning constants, game state, judging, phrases, splash types
    ├── achievements.js Achievement list, unlock checks, saving
    ├── timeofday.js    Day → afternoon → evening → morning lighting, sun, moon, stars
    ├── update.js       Physics, spin momentum, camera
    ├── render.js       Scene, splashes, dive card, sticky note, judges, menus, game over
    ├── trophies.js     Achievement pop-ups and the trophy case screen
    ├── input.js        Keyboard, mouse/touch, menu handling
    └── main.js         Animation loop (starts the game)
```

The scripts share global variables, so keep the load order in `index.html`.

## Tuning

Most gameplay knobs are constants at the top of `js/state.js`:

| Constant | What it does |
|---|---|
| `TRIES` | Tries per cliff height (3) |
| `PERFECT_BONUS` | Bonus points for a perfect 40 (10) |
| `SPIN_START` / `SPIN_ACCEL` / `SPIN_MAX` | Spin speed while holding (spins per second), how fast it builds, the top speed (1.5) |
| `SPIN_COAST` | How quickly the spin fades after letting go (lower = longer coast) |
| `OPEN_W` | Leftover spin speed when fully stretched out (0: the spin fades to a stop, so a tap adds the same at any height) |
| `CARD_SPIN_SHARE` | Share of the possible spins a card may ask for (0.7) |
| `KICK_X` / `KICK_Y` / `KICK_DIST` | Jump-off speed and how far out before dropping straight down |

Elsewhere:

- `js/levels.js`: cliff heights (`heightOf`), spin progression (`spinPool`), pass scores (`needOf`).
- `js/state.js`: `PHRASES` (words per landing type) and `SPLASH_LOOKS` (which splashes each landing can use).
- `js/achievements.js`: `ACHIEVEMENTS`. Add one by giving it an id, title, description and a test.
- `js/timeofday.js`: `DIVES_PER_PHASE` (10) and the colours of each phase in `PHASES`.

## Running

Open `index.html` in any modern browser, or serve the folder (for example `npx serve .` or `python3 -m http.server`). Handwriting fonts load from Google Fonts. Offline, it falls back to a system font.
