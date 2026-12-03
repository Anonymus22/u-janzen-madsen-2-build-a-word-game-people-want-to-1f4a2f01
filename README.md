# WORDCHAIN RUSH

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Anonymus22/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Anonymus22/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game for the make.fun bounty
**[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)**.

## The game

**WORDCHAIN RUSH** -- chain words by their last letter, against a 150-second clock.

## Rules

1. Type a word (3-8 letters) and press **Enter**. It must be a real word from the game's built-in list.
2. Your next word must **start with the LAST letter** of the word you just played: APPLE -> ELEPHANT -> TIGER ...
3. **Longer words score more:** 10 points per letter, times your combo multiplier.
4. **Chain fast!** A word within 6 seconds of the last one earns a QUICK BONUS, and every 3 words in a row raises your combo (up to x5).
5. **3 strikes end the round:** a word that breaks the rules, is not in the list, or was already played costs one strike.
6. The round lasts **150 seconds**. Beat the clock, then earn up to **3 stars**.

## The twist

The chain itself is the board -- every word you play chooses the letter your next word must start with, so a clever long word can open up the whole list... or trap you on a dead letter like Q or Z.

## Controls

- **Keyboard:** type a word, press Enter to submit.
- **Mouse:** click START ROUND, PLAY WORD, PLAY AGAIN, and the sound toggle.
- **Sound:** synthesized live with WebAudio; mute anytime with the button in the footer.

## Run it

Serve `game/` with any static server and open `index.html` -- no install, no network:

```sh
node serve.ts   # then open http://localhost:8080
```

## Files

- `game/index.html` -- the page; `game/src/` -- one module per job (config, word list, rules, rendering, sound, staged screenshots, bootstrap).
- `main.ts` -- the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `screenshots/` -- 3 real renders of the game: how-to-play, mid-round, end-of-round.
- `shots.json` -- the `?shot=` scene behind each screenshot.
