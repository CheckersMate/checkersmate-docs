---
title: Match lifecycle
description: The CheckersGame state machine — open, active, finished, cancelled — plus the clock, draw offers, and settlement.
---

Every match lives in the `CheckersGame` contract from challenge to
settlement. The contract owns the stakes, the clock, the rules, and
the ratings, so settlement, payout, and the rating update happen
atomically in one invocation. There is no separate payout or rating
function.

## States

```text
            create_match          accept_match
  (none) ───────────────► Open ───────────────► Active
                            │                      │
                            │ cancel_match         │ winning move
                            ▼                      │ resign
                        Cancelled                  │ claim_timeout
                                                   │ accept_draw
                                                   ▼
                                               Finished
```

| Status | Meaning |
| --- | --- |
| `Open` | Challenge posted, creator's stake in escrow, waiting for an acceptor. The creator may cancel for a full refund. |
| `Active` | Both stakes in escrow, game in progress, clock running for the player to move. |
| `Finished` | Settled: pot paid (or split on a draw), ratings and records updated, winner recorded (none for a draw). |
| `Cancelled` | Creator withdrew an open challenge and was refunded. Terminal, like `Finished`. |

Match IDs are assigned sequentially starting at 1.

## Creating a challenge

`create_match` validates the time control (60 to 604,800 seconds per
move) and the stake (within the global 1–10 USDC bounds and within
the creator's [rating-bracket cap](/protocol/ratings-and-stakes/)),
then pulls the creator's stake into the contract in the same
invocation. The creator is always **light**. The opponent argument
decides the challenge type:

- **Open challenge** — no opponent named; anyone who passes the
  rating-gap and stake-cap checks may accept.
- **Direct challenge** — one opponent named; only that address may
  accept, and the app shows it only to them.

The variant is chosen at creation, stored on the match, and cannot
change afterwards.

## Accepting

`accept_match` requires the match to be `Open`, the acceptor to be
someone other than the creator (and the named opponent on a direct
challenge), a rating gap of at most 400 points, and a stake within
the acceptor's bracket cap. It pulls the matching stake into escrow,
marks the match `Active`, sets the first mover from the variant —
dark (the acceptor) in English and Pool, light (the creator) in the
other six — and sets `move_deadline` to now plus `seconds_per_move`.

## Playing

`make_move` takes a path of square indices: two squares for a single
step, more for a multi-jump capture chain, submitted as one move.
Only the player to move may call it, and the contract validates the
whole path against the match variant, including mandatory capture
and each variant's capture-choice rule. A legal move updates the
board, passes the turn, and resets the deadline. A winning move —
capturing the opponent's last piece or leaving them with no legal
move — settles the match immediately.

Moving after the deadline is still accepted until a timeout is
claimed; the deadline only arms the claim.

## The clock

The time control is per move, not per game: `seconds_per_move` is
chosen by the challenger, from 60 seconds to 7 days. Only the player
to move has a running clock. Once the current time is past
`move_deadline`, **anyone** may call `claim_timeout`; the player to
move forfeits and the opponent takes the pot. Before the deadline the
call fails with `DeadlineNotPassed`.

## Draw offers

Either player may offer a draw while the match is active. The offer
records the current move count and **stays valid for 2 moves**: the
opponent may accept while fewer than 2 further moves have been
played. A move that makes the offer 2 or more moves old clears it,
and an expired offer behaves as no offer. Accepting your own offer
fails; only the opponent can accept. An accepted draw splits the pot
equally (an odd stroop goes to light) and updates both ratings as a
draw.

## Resigning and cancelling

- `resign` ends an active match at once; the opponent wins the pot.
  Only a participant may resign.
- `cancel_match` is only for an `Open` match and only for its
  creator; it refunds the creator's stake in full. Once a match is
  active there is no cancel — resign, draw, timeout, or play it out.

## Settlement

Every finish — win by move, resign, timeout, or accepted draw — goes
through one settlement path in the contract:

1. The pot (twice the stake) is paid to the winner, or split on a
   draw.
2. Both ratings are updated with the integer ELO table (see
   [Ratings and stakes](/protocol/ratings-and-stakes/)).
3. Both players' records (wins, losses, draws, matches played) are
   updated.
4. The match is marked `Finished` with the winner recorded, and
   `match_finished` plus two `rating_updated` events are emitted.

Because payout and ratings settle together, a finished match can
never leave a pot unpaid or a rating stale.
