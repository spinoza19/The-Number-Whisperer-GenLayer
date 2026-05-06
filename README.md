# Number Whisperer · The Number Market

A weekly multiplayer guessing game built on **GenLayer Bradbury Testnet**.
Players bid on real-world numbers (crypto prices, populations, GDP, science facts) — closest answer wins, settled fully on-chain.

![Stack](https://img.shields.io/badge/contract-py--genlayer%201.x-orange) ![Chain](https://img.shields.io/badge/chain-Bradbury%20%E2%80%A2%204221-blue) ![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20Vite-9cf)

## What it does

- **5 rounds, up to 8 players per room** — host issues a room ticker, friends join with the code.
- **Proximity scoring** — `score = (1 − error%) × 1000` per round.
- **XP that scales with accuracy** — closer guesses = more XP, plus a small rank bonus.
- **Weekly category rotation** — every week features a new category from the bank (Crypto & Markets, World Populations, Science & Space, Economy & Finance).
- **One play per category per week per address** — enforced on-chain by a `weekly_played` lock.

## Architecture

```
contracts/number_whisperer.py    Intelligent Contract (deterministic, no LLM)
deploy.cjs                       Bradbury deploy script (genlayer-js)
frontend/                        Vite + React UI ("The Number Market")
config.json                      Last deployed contract address
```

The frontend uses **state polling** instead of `waitForTransactionReceipt` to confirm
writes — every write submits the TX, then polls `getRoom(roomId)` every ~1.2s until
the expected state change appears, with a 3-minute timeout fallback.

## Run locally

```bash
# 1. Install
npm install
cd frontend && npm install && cd ..

# 2. Configure deployer key
cp .env.example .env
# edit .env, paste a Bradbury testnet private key (fund it from the faucet first)

# 3. Deploy contract
node deploy.cjs
# → updates config.json with the new address

# 4. Update frontend ADDR in frontend/src/contract.js to the new address

# 5. Run the UI
cd frontend
npm run dev
```

Open the URL Vite prints, click **CONNECT WALLET** in the top-right (MetaMask), and
either **HOST A NEW ROOM** or paste a room code to join.

## Game flow

1. **Host** creates a room → contract picks 5 questions deterministically based on `(week_id, room_id)`.
2. **Players** join with the room code (subject to weekly lock).
3. **Host** flips the switch → game starts.
4. Each round: every seat submits a numeric bid → host rings the bell to reveal the truth → scores are computed on-chain.
5. After 5 rounds: XP is distributed (proximity + rank bonus) and written to the global leaderboard.

## Built with

- [`py-genlayer`](https://docs.genlayer.com) for the Intelligent Contract
- [`genlayer-js`](https://www.npmjs.com/package/genlayer-js) for chain wiring
- [`React 18`](https://react.dev) + [`Vite 5`](https://vitejs.dev) for the frontend

Editorial / trading-floor design system — Inter Tight + JetBrains Mono + Fraunces.

## License

MIT.
