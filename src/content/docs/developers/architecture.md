---
title: Architecture
description: How the contract, SDK, web app, indexer, API, and bot engine divide responsibility — and why the contract is the source of truth.
---

CheckersMate splits into an on-chain core that owns money and rules,
and off-chain services that make it browsable. The dividing line is
strict: anything that can change a match outcome lives in the
contract; everything else is a cache, a client, or a practice
opponent.

## The contract owns the game

`CheckersGame` is a single Soroban contract holding every match from
challenge to settlement: stakes in escrow, the per-move clock,
variant rules validation, draw offers, and ELO ratings. Match
lifecycle, settlement, payout, and the rating update are tightly
coupled, so they settle atomically in one invocation — a finished
match can never leave a pot unpaid or a rating stale. Its only
external dependency is the USDC Stellar Asset Contract, which it
calls to pull stakes in and pay winnings out.

Deliberately not in the contract: bot games, matchmaking and
leaderboards (indexer concerns), chat and social features (app
layer), and tournaments (a later phase the match primitive already
supports).

## The SDK is the only contract client

The frontend is a pnpm workspace. `packages/sdk`
(`@checkersmate/sdk`) is a typed contract client with no React or
browser imports: contract types and error mapping, USDC and rating
helpers, read and write clients over Soroban RPC, contract-event
subscription, and a pure rules module mirroring the contract for all
eight variants.

For every write the SDK builds the invocation, simulates it first,
and refuses to submit when simulation fails — the contract error is
surfaced by name in plain words. On success it returns the unsigned
transaction for the caller's Freighter wallet to sign. **The SDK
never signs and never holds a key.** The web app (`apps/web`,
Next.js) never builds a transaction or calls the RPC directly; it
goes through the SDK for contract work and through the backend API
for indexed reads and bot games.

The client-side rules module exists so the UI can highlight legal
destinations and reject an illegal move before a fee is spent. The
contract remains the final authority: any disagreement between the
module and the contract is a bug in the module.

## The backend indexes and serves; it never decides

The backend is a Fastify service with three parts, backed by
PostgreSQL 17:

- **Indexer** — polls Soroban RPC `getEvents` for the contract,
  starting from the deployment ledger, and stores matches, moves,
  and ratings. The cursor is persisted, so a restart resumes where
  it stopped. Every handler is idempotent, keyed by the raw RPC
  event ID, so reprocessing a batch changes nothing. The last few
  ledgers are re-checked each poll as a reorganisation guard,
  polling backs off exponentially on RPC rate limits, and any
  coverage gap is reported in `GET /health`, never hidden. Fields
  the events do not carry — variant, board, deadline — are read
  from `get_match`; status only ever transitions from events.
- **API** — open challenges, match detail, player profiles and
  history, leaderboard, and health, in the exact shapes the
  frontend expects. One error shape everywhere, reads rate-limited
  per IP, CORS restricted to configured origins. No endpoint writes
  a match, a rating, or a stake.
- **Bot engine** — free, unrated practice games in five ELO-labelled
  bands. Sessions persist in Postgres; the human plays light; bots
  obey the same rules module as the contract, mandatory capture
  included.

The backend never submits a transaction, never holds a key, holds
no user funds, and cannot change a match outcome.

## Source of truth

The contract is the source of truth for every match. The index is a
read cache that exists because the contract has no "list open
matches" function. On any disagreement between the index and a
fresh `get_match` read, the contract wins and the UI says the
listing may be out of date. The match page reads the contract
directly and follows contract events, so the board a player stakes
on is never just a cached copy.

## Hosting plan

The contract is deployed on Stellar testnet
([`CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`](https://stellar.expert/explorer/testnet/contract/CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR)); the frontend and backend are not hosted yet.
The planned topology is a $0/month free stack: frontend on Cloudflare
Workers, backend and PostgreSQL 17 in Docker on an Oracle Cloud
Always Free Arm VM with TLS via Cloudflare Tunnel and nightly
database backups, with a card-free fallback (Render, Supabase,
Workers cron indexer) documented if Oracle is unavailable. Until
hosting lands, configuration comes from environment variables
and empty values produce honest "not configured" states — see
[Local setup](/developers/local-setup/).
