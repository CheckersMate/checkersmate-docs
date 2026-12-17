---
title: Local setup
description: Verified toolchain versions and how to run the contract, frontend, backend, and docs locally.
---

The contract is deployed on Stellar testnet
([`CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`](https://stellar.expert/explorer/testnet/contract/CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR)); the frontend and backend run locally today.
The recorded testnet values are in each repo's `.env.example`;
empty values still produce honest "not configured" states instead
of guessing.

## Toolchain (verified versions)

| Tool | Version | Notes |
| --- | --- | --- |
| Rust | 1.100.1 (stable) | Via rustup; `wasm32v1-none` target required for Soroban builds |
| Stellar CLI | 30.0.1 | There is no 29.x CLI release; versioning went 28.1.0 → 30.0.1 |
| soroban-sdk | 29.0.1 | Pinned in the contract workspace |
| Node.js | v24.22.1 | Frontend, backend, and docs |
| pnpm | 10.28.0 | All JavaScript repos |
| TypeScript | 7.0.2 | Frontend, backend, and docs |
| Next.js / React | 16.5.0 / 19.3.1 | Frontend web app |
| Tailwind CSS | 4.3.5 | Frontend web app |
| @stellar/stellar-sdk | 17.4.0 | Frontend SDK and backend |
| @stellar/freighter-api | 6.0.1 | Wallet signing, frontend only |
| Fastify / pg | 5.12.9 / 8.23.1 | Backend |
| PostgreSQL | 17 | Backend database |
| Astro / Starlight | 7.5.1 / 0.43.3 | This docs site |

## The four repos

All under the [CheckersMate GitHub org](https://github.com/CheckersMate):

- `checkersmate-contract` — the `CheckersGame` Soroban contract.
- `checkersmate-frontend` — Next.js web app plus the typed SDK
  (`packages/sdk`).
- `checkersmate-backend` — event indexer, read API, bot engine.
- `checkersmate-docs` — this site.

## Contract

```sh
cd checkersmate-contract
cargo test                 # rules, ratings, and integration tests
stellar contract build     # Wasm must stay under the 64 KB limit
```

The built Wasm is 23,401 bytes. Deployment scripts live in
`scripts/`; they deploy and then call `initialize` once with the
admin, the USDC contract, 1 USDC minimum stake, 10 USDC maximum
stake, and K-factor 32. The deploy scripts reference the testnet USDC contract; the public
testnet RPC is `https://soroban-testnet.stellar.org`.
Mainnet has no SDF-run public Soroban RPC, so a mainnet deployment
needs a provider RPC URL from the environment.

## Frontend

```sh
cd checkersmate-frontend
pnpm install
cp .env.example apps/web/.env.local
pnpm dev
```

Configuration is environment-only (`apps/web/.env.local`). Empty
values are honest states, not errors:

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_STELLAR_NETWORK` | `testnet` (default) or `mainnet` |
| `NEXT_PUBLIC_CONTRACT_ID` | Deployed contract ID; testnet value `CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`. Empty disables contract actions and the UI says so |
| `NEXT_PUBLIC_MIN_STAKE_USDC` / `NEXT_PUBLIC_MAX_STAKE_USDC` | Stake bounds matching the deployed contract (1 and 10) |
| `NEXT_PUBLIC_STELLAR_RPC_URL` | Soroban RPC endpoint. Testnet defaults to the SDF public endpoint; mainnet must set a provider URL |
| `NEXT_PUBLIC_BACKEND_API_URL` | Backend API base URL. Empty shows honest empty states for indexed data and bot games |

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`,
and `pnpm --filter @checkersmate/web test:e2e` (Playwright against a
local production build with mocked Freighter, RPC, Horizon, and
backend).

## Backend

```sh
cd checkersmate-backend
pnpm install
cp .env.example .env       # fill in DATABASE_URL; CONTRACT_ID is the testnet ID above
pnpm build
pnpm start
```

Configuration is environment-only. Never commit a real `.env`.

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | PostgreSQL 17 connection string |
| `STELLAR_NETWORK` | `testnet` (default) or `mainnet` |
| `STELLAR_RPC_URL` | Soroban RPC endpoint; empty on testnet uses the SDF public endpoint |
| `STELLAR_MAINNET_RPC_URL` | Required on mainnet; there is no SDF-run public mainnet RPC |
| `CONTRACT_ID` | Deployed `CheckersGame` ID; testnet value `CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`. Empty keeps the indexer off and `/health` says so |
| `INDEXER_START_LEDGER` | Ledger the contract was deployed at; indexing starts here |
| `PORT` / `HOST` | HTTP bind; defaults 3000 and 0.0.0.0 |
| `CORS_ORIGINS` | Comma-separated browser origins allowed by CORS; empty allows none |
| `RATE_LIMIT_MAX` | Read rate limit per IP per minute; default 600 |

Migrations are plain SQL in `src/db/migrations/`, applied in order at
startup and never edited after they have run anywhere. Tests never
call a real network or database server: PostgreSQL runs in-process
via PGlite, executing the production migrations and queries
unchanged. Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`,
`pnpm build`.

## Docs (this site)

```sh
cd checkersmate-docs
pnpm install
pnpm dev        # local preview with hot reload
pnpm build      # static output in dist/, with internal-link validation
pnpm preview    # serve the built site
```

The build fails on a broken internal link, so cross-references
between pages cannot silently rot.
