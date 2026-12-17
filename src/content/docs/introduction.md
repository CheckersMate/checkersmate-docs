---
title: Introduction
description: What CheckersMate is, how a wagered match works, and where the contract, app, and backend each fit.
---

CheckersMate is a wagered, turn-based checkers game on
[Stellar](https://stellar.org). Two players stake USDC against each
other, play a full game of checkers under one of eight rule sets, and
the contract pays the winner and updates both players' ELO ratings in
the same transaction that ends the game.

There is no house and no operator in the middle. The stakes sit in the
`CheckersGame` Soroban contract from the moment each player commits
them until settlement, and every rule — legal moves, mandatory
captures, the clock, rating brackets, stake caps — is enforced by that
contract, not by the website.

## How a match works

1. **A challenge is posted.** The creator picks a variant, a stake
   between 1 and 10 USDC, and a time control between 60 seconds and
   7 days per move. The challenge is either open to anyone or directed
   at one named opponent. Creating it pulls the creator's stake into
   escrow immediately. The creator always plays light.
2. **An opponent accepts.** The acceptor's matching stake is pulled
   into escrow, the match becomes active, and the clock starts for the
   first mover. Who moves first follows the variant's tradition: dark
   in English and Pool, light in the other six. Acceptance is only
   possible when the two ratings are at most 400 points apart and the
   stake fits the acceptor's rating-bracket cap.
3. **The game is played move by move.** Each move is a path of squares
   — a single step or a multi-jump capture chain — validated by the
   contract against the match variant. Captures are mandatory in every
   variant. If the player to move lets the deadline pass, anyone may
   claim a timeout win for the opponent.
4. **Settlement is automatic.** A winning move, a resignation, a
   timeout claim, or an accepted draw ends the match. The contract
   pays the pot (the whole pot to the winner, split on a draw) and
   updates both ratings and records atomically. There is no separate
   payout or rating step to call, and nothing to withdraw.

The full state machine is in [Match lifecycle](/protocol/match-lifecycle/),
and the rating maths is in [Ratings and stakes](/protocol/ratings-and-stakes/).

## Ratings keep stakes fair

Every player starts at an ELO rating of 1000, adjusted after each rated
match with a K-factor of 32. Two guardrails keep matches competitive
and stakes proportionate:

- You can only accept a match against a player within **400 rating
  points** of you.
- Your **rating bracket caps your stake**: 25% of the 10 USDC maximum
  (2.5 USDC) below 1200, rising to the full 10 USDC at 1600 and above.

Both rules are checked by the contract at creation and acceptance, so
the app can explain them but cannot waive them.

## Eight variants

The challenger chooses the rules at creation, and the choice is stored
on the match: English, International (10×10), Brazilian, Russian,
Pool, Italian, Spanish, and Turkish. They differ in board size, how
men capture, whether kings fly, how capture routes are chosen, and who
moves first. See [The eight variants](/protocol/variants/) for the
complete table.

## Free bot games

Alongside rated matches, CheckersMate offers practice games against
bots in five strength bands, labelled 1000 (Beginner) to 1800
(Master). Bot games are free, unrated, and off-chain: no wallet, no
stake, no contract call, and no entry in your history or on the
leaderboard. See [Bot games](/guides/bot-games/).

## The pieces of the system

| Piece | Role |
| --- | --- |
| `checkersmate-contract` | The `CheckersGame` Soroban contract: match lifecycle, stake escrow, clock, rules, ratings. The source of truth for every match. |
| `checkersmate-frontend` | The web app and a typed SDK. The SDK is the only code that talks to the contract; it builds and simulates transactions and never signs or holds a key. Signing happens in the player's Freighter wallet. |
| `checkersmate-backend` | An event indexer, read API, and bot engine. It serves open-challenge lists, history, and the leaderboard, and plays the bot games. It never submits a transaction, holds a key, or changes a match outcome. |
| `checkersmate-docs` | This site. |

The backend index is a read cache. If it ever disagrees with a fresh
contract read, the contract wins — see
[Architecture](/developers/architecture/).

## Deployment status

The contract is **deployed on Stellar testnet** (2026-12-17):
[`CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`](https://stellar.expert/explorer/testnet/contract/CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR), stakes 1–10 USDC, K-factor 32. The frontend and
backend are built and tested but not hosted yet, so there is no live
app URL, and these docs will not invent one. Everything can be run
locally today — see
[Local setup](/developers/local-setup/).
