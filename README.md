# 🌻 Sunpetal Hollow — a pocket garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zairzuab/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zairzuab/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunpetal Hollow** is an original gardening game that runs offline in a desktop browser from its own static files — no library, no network request, all art drawn on canvas and all sound synthesized with WebAudio.

## How to play

You tend twelve beds through a 40-day year — Spring, Summer, Autumn, Winter, ten days each.

- **Plant:** click a seed in the pouch (or press 1–6), then click an empty bed.
- **Water:** press W for the watering can and click a bed. A crop only grows on a day it was watered, so water carries the garden forward — and rain waters every bed for free.
- **Harvest:** press E and click a crop marked READY. **Sell:** press S to sell the basket.
- **End Day:** Space or the moon button. Weeds may sprout overnight; watering washes them away.

## The choice that matters

Six original crops pay off on different schedules: quick Star Carrots (2 days), golden Sunpetals, violet Moonberries, thirsty Dewmelons, slow Ember Pumpkins (6 days, the big payout), and Cloudbeans — the only crop that shrugs off winter frost. Each crop loves one season: plant it there and it grows a day faster and sells for 4 extra coins. So every planting is a bet on the season ahead.

## What you see

- Beds with crops at every stage — seed, sprout, growing, ready — each crop recognisable by its own colour and shape
- The gardener at the side of the beds, watering can in hand (tilted, with droplets, when the can is selected)
- The seed pouch (counts, prices, favourite seasons) and the harvest basket (what you picked, what it is worth)
- The season calendar: all four seasons with their ten days, the current day ringed in gold, and the weather of the day

## Play it

Serve `game/` with any static server and open `index.html`, e.g. `python3 -m http.server` inside `game/`. Keyboard and mouse. No build step, no network.

## Shots

The screenshots in `screenshots/` are real renders of the game's own code, staged with `?shot=1..4` (see `shots.json`): spring day 4, summer day 13, autumn day 24, winter day 33.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. `vendor/makefun-game.ts` is the kit's copy, unchanged.

Entry for the [make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200).
