---
title: API reference
description: Backend HTTP endpoints and the frontend SDK surface.
---

The backend API serves indexed reads and bot games to the frontend.
It is JSON in and out, with one error shape everywhere:

```json
{ "error": "<code>", "message": "<plain words>" }
```

Reads are rate-limited per IP and CORS allows only the origins named
in `CORS_ORIGINS`. There is no auth except a bot-game session ID.
No endpoint writes a match, a rating, or a stake — those are
contract state, changed only through the
[contract functions](/contract/reference/).

## Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /health` | `{ latestLedger, lag, gap }` — indexer status: latest ledger processed, lag behind the RPC's latest ledger, and any coverage gap. Reports honestly when no contract ID is configured and the indexer is off. |
| `GET /matches/open?variant=&min_stake=&max_stake=&sort=` | Open challenges. Filters: variant, stake range (stroops). Sort: `newest` (default), `stake`, `creator_rating`. Each entry carries match ID, creator, opponent (or null), variant, stake, seconds per move, and creator rating. |
| `GET /matches/:id` | One match with its move list, board snapshot, status, and rating changes when finished. |
| `GET /players/:address` | Rating, wins, losses, draws, matches played. Unknown addresses read as defaults: rating 1000, zero counts. |
| `GET /players/:address/matches` | That player's match history, newest first, with variant, opponent, stake, result, and rating change. |
| `GET /leaderboard?limit=` | Players with at least one finished rated match, ordered by rating descending. |
| `POST /bot-games` | Create a practice session: `{ variant, band }`. Returns the session ID and starting board (including the bot's opening move in English and Pool, where dark moves first). |
| `GET /bot-games/:id` | Session state. |
| `POST /bot-games/:id/move` | Play a move: `{ path: [square, ...] }`. Validates the path, applies it, and returns the state after the bot's reply, or the game result. |

Bot bands are the ELO labels 1000, 1200, 1400, 1600, and 1800; see
[Bot games](/guides/bot-games/). Bot sessions are never listed
publicly.

## Frontend SDK

`@checkersmate/sdk` in `checkersmate-frontend/packages/sdk` is the
typed contract client. The web app never builds a transaction,
encodes an argument, or calls the RPC directly.

- **Reads** — `getMatch`, `getRating`, `getStats`: thin typed
  wrappers over the contract reads, via RPC simulation. An unknown
  match ID surfaces `MatchNotFound` as a typed error.
- **Writes** — `createMatch`, `acceptMatch`, `cancelMatch`,
  `makeMove`, `offerDraw`, `acceptDraw`, `resign`, `claimTimeout`:
  one typed function per contract write, same names and parameters,
  acting address first. Each simulates before returning the unsigned
  transaction for Freighter to sign; a simulation failure is returned
  as the named contract error in plain words. The SDK never signs
  and never holds a key.
- **Events** — `subscribeEvents` polls `getEvents` filtered by
  contract ID and delivers decoded events in ledger order, resuming
  from a persisted cursor. A malformed event is logged and skipped,
  never delivered and never allowed to stop the stream.
- **Pure modules** — `rules.ts` (all eight variants: board setup,
  legal moves, mandatory capture, multi-jumps, crowning, win
  detection), `ratings.ts` (the ELO table, brackets, and stake
  caps from [Ratings and stakes](/protocol/ratings-and-stakes/)),
  and `usdc.ts` (stroops ↔ USDC conversion at 7 decimals, integer
  math only).

With no contract ID configured, the SDK reports the not-deployed
state and the app disables contract actions rather than guessing an
address.
