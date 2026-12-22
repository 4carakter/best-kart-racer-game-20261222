# Karapan Sapi Turbo — balapan gerobak sapi

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/4carakter/best-kart-racer-game-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/4carakter/best-kart-racer-game-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

Entry for the make.fun bounty **Make the best kart racer game**:
<https://make.fun/bounty/best-kart-racer-game-20261222-1600>

Karapan sapi Madura, but turbo: two bulls, one wooden cart, a dirt circuit,
five rival drivers, and item boxes full of cabai rawit. Race 3 laps, drift
the muddy corners to charge a boost, drop banana peels, hide behind a
kerupuk shield, and cross the finish first.

![Karapan Sapi Turbo](screenshots/1-start.jpg)

## How to play

- **↑ / W** gas, **↓ / S** rem, **← → / A D** belok
- **SHIFT** + belok = drift; lepas buat boost
- **SPASI** pakai item: 🌶 cabai boost, 🍌 kulit pisang, 🍘 kerupuk shield, 🪙 koin
- Ambil kotak **?** dan koin Rp di lintasan; 10 koin = boost
- Layar sentuh: tombol di layar
- **R** balapan lagi setelah finish

## Run

Static files, no build, no network: open `game/index.html`, or
`node serve.ts` then http://localhost:8080. `main.ts` hands the game in
(copies `game/` + `screenshots/` to `/output`, writes `dossier.json`).

Source is split by job: `game/src/track.js` (circuit geometry),
`racers.js` (drivers + AI), `items.js` (pickups), `render.js` (canvas art,
HUD, minimap), `audio.js` (procedural WebAudio), `main.js` (race loop).
