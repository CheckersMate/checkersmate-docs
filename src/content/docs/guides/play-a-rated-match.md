---
title: Play a rated match
description: Connect Freighter, create or accept a challenge, play with the clock, offer draws, resign, and claim timeouts.
---

:::note[Deployment status]
The contract is deployed on Stellar testnet
([`CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`](https://stellar.expert/explorer/testnet/contract/CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR)); the app is built and tested but not hosted
yet, so there is no live app URL. This guide describes the flow as
built — see [Local setup](/developers/local-setup/) to run the app
yourself against the testnet contract.
:::

## Connect your wallet

CheckersMate uses the [Freighter](https://www.freighter.app) wallet —
it is the only wallet supported. Click **Connect Freighter**, approve
access in the extension, and the app reads your address, USDC
balance, rating, and bracket into the header.

If Freighter is on a different network than the app is configured
for, contract actions are blocked and the app says which network to
switch to. It never asks you to sign a transaction for the wrong
network. Declining a signature in Freighter sends nothing; the app
says so plainly rather than showing an error.

Your rating starts at 1000. It, your bracket, and your stake cap are
explained in [Ratings and stakes](/protocol/ratings-and-stakes/).

## Create a challenge

The create form asks for four things:

- **Variant** — one of the [eight variants](/protocol/variants/),
  each shown with its full rules and first mover. You play light; in
  English and Pool your opponent (dark) moves first.
- **Opponent** — leave open for anyone to accept, or enter a Stellar
  address for a direct challenge only that player can accept.
- **Stake** — between 1 and 10 USDC, and no more than your bracket
  cap (2.5 USDC for a new player). The form shows your balance and
  refuses a stake above it.
- **Time control** — seconds allowed per move, from 60 seconds to
  7 days. Presets cover 1 minute, 5 minutes, 15 minutes, 1 hour,
  1 day, and 7 days, or enter a custom value in the same range.

Every validation failure names the rule and the allowed range before
any transaction is built. On submit, Freighter signs `create_match`
and your stake moves into escrow. The match shows as **Open** until
someone accepts; while it is open you can cancel it from the match
page for a full refund.

## Accept a challenge

The challenges list shows open challenges with variant, stake, time
control, and the creator's rating and bracket. You can filter by
variant and stake range and sort by stake, creator rating, or newest.

A challenge you cannot accept is shown disabled with the exact
reason — for example "rating gap 520 — limit is 400" or "stake above
your cap of 2.5 USDC". A direct challenge made for you appears with
"challenged you"; nobody else can accept it.

Accepting is one click, then Freighter signs. Your matching stake
moves into escrow, the match becomes active, and the clock starts
for the first mover.

## Play the game

Click a piece to see its legal destinations, then click a
destination to move. A multi-jump is built click by click along the
path and submitted as one move. Illegal destinations are never
clickable, and when a capture is available the board says "you must
capture" and highlights only captures — captures are mandatory in
every variant.

The board is read from the contract, flips so your pieces are at the
bottom, distinguishes kings from men, and highlights the last move.
It updates live when your opponent moves.

The clock counts down from the move deadline for the player to move
only. When it passes, the clock shows "time up" and either player
can claim the timeout win — in fact anyone may call it, and the
player who let the clock run out forfeits the pot. Moving after the
deadline still counts until a timeout is claimed, so move quickly
rather than assuming the game is already lost.

## Draws, resigning, and the result

- **Offer a draw** at any point while the match is active. The offer
  stays valid for 2 moves; the banner shows how many moves of
  validity remain. Your opponent accepts within that window or the
  offer expires.
- **Resign** is a two-step action (Resign, then Confirm) and pays
  the pot to your opponent.
- When the match finishes — by capture, block, resignation, timeout,
  or accepted draw — the match page shows the winner and reason, the
  pot paid, and both players' rating changes. Settlement already
  happened on-chain in the same transaction; there is nothing to
  withdraw.

Your profile shows your rating, bracket, stake cap, record, and
match history with the rating change per match, and the leaderboard
ranks every player with at least one finished rated match.

## Before you stake

- Stakes are real USDC in escrow from the moment you create or
  accept. An open challenge can be cancelled for a refund; an active
  match cannot.
- Check the variant and time control before accepting — a 60-second
  clock is a very different game from 7 days per move.
- New players can stake at most 2.5 USDC and face opponents rated at
  most 1400. Both limits rise as your rating does.
