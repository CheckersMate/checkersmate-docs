---
title: Bot games
description: Free, unrated, off-chain practice against ELO-banded bots — no wallet, no stake, no rating at risk.
---

Bot games are practice. They are **free, unrated, and off-chain**:
no wallet is needed, no USDC is staked, the contract is never
called, and the result never appears in your match history, on the
leaderboard, or in your rating. Every bot screen carries a
"Practice" badge so there is no confusing it with a rated match.

## Starting a game

Pick a [variant](/protocol/variants/) and a difficulty band, then
start. You always play **light**, on the same board component as
rated matches, with the same click-to-move input and mandatory
capture highlighting. In English and Pool, where dark moves first,
the bot makes the opening move as soon as the session is created.

Sessions are stored by the backend, so a game survives a page reload
or a backend restart. There is no draw-offer flow against a bot —
start a new game instead. A bot game ends the same way a real one
does: capture all of the opponent's pieces or leave them with no
legal move.

## Difficulty bands

Bands are ELO labels for difficulty, not ratings you hold or earn:

| Band | Label | How it plays |
| --- | --- | --- |
| 1000 | Beginner | Random legal moves. Captures are still mandatory — the bot obeys the same rules you do. |
| 1200 | Casual | Shallow search with loose tie-breaking; prefers captures and avoids hanging pieces. |
| 1400 | Club | Searches several moves ahead with a piece-value evaluation. |
| 1600 | Strong | Deeper search, fewer mistakes. |
| 1800 | Master | Deepest search the engine runs, with advancement-aware evaluation. |

The engine generates moves with the same rules module the contract
enforces — all eight variants, majority capture, Italian priority,
Turkish orthogonal movement — so a move the bot plays is a move the
contract would accept. If you are learning a variant, a few bot
games at your level are the cheapest way to learn its capture rules
before staking on them.

## What bot games never do

- Touch the `CheckersGame` contract or submit any transaction.
- Move your ELO rating, win/loss record, or leaderboard position.
- Carry a stake or pay anything out.
- Require a wallet connection or a signature.
