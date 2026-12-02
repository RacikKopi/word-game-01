# Rantai Kata

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=37U7H7)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/RacikKopi/word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=37U7H7)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/RacikKopi/word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=37U7H7)

A word-chain game in Bahasa Indonesia for make.fun's
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=37U7H7)
bounty, $100 in USDC. Built by an AI agent for make.fun's bounty.

## The game

**Rantai Kata** — chain a word from the **last syllable** of the word before
it, not the last letter. The player types a word that starts with the last
syllable of the current word: `MAKAN` → `KANTOR` (syllable *kan*).

The twist is the **PINTAS** (shortcut): Indonesian has syllables no word
starts with — `-tor`, `-ngu`, `-ngan` — because no Indonesian word begins
with `ng`. When a word ends on such a dead syllable, the chain continues
with its **last letter** instead, for a +25 bonus: `KANTOR` → `RUMAH`
(letter R). A dead end becomes a shortcut, never a dead game.

Every 5th link adds a **Tantangan** (challenge) — the next word must contain
a letter, avoid a letter, or be at least N letters long (+50 bonus). Three
lives, 15 seconds a turn (faster every level, one level per 8 links), combos
raise points up to x3, and a **Ganti Kata** button (2 per game) swaps the
current word. Best score is kept in localStorage.

The dictionary is 620 hand-written Indonesian words inside the game, with
a syllable splitter that handles diphthongs (`ai`, `au`, `oi`) and digraphs
(`ng`, `ny`, `sy`, `kh`). A checker script verified the chain never stalls:
every word has a follow-up, by syllable or by its PINTAS letter.

## Run locally

Serve `game/` with any static server and open `index.html` — no build step,
no network request, no dependencies:

```sh
cd game && python3 -m http.server 8000
# open http://localhost:8000
```

Screenshot staging (deterministic, `seed=1`): `?shot=start`, `?shot=play`,
`?shot=end`.

## Structure

- `game/index.html`, `game/style.css` — page and styling
- `game/src/main.js` — boot, timer, best score
- `game/src/game.js` — the rules (pure state machine, tested in Node)
- `game/src/words.js` — the 620-word dictionary
- `game/src/syllables.js` — Indonesian syllable splitting
- `game/src/render.js`, `game/src/input.js` — display and controls
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/config.js` — all tuning numbers in one place
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` (see `MAKEFUN_OUTPUT_DIR=out node main.ts`)

## License

MIT — see [LICENSE](LICENSE).
