---
title: Ratings and stakes
description: Integer ELO with a five-band expected-score table, rating brackets, stake caps, and worked examples.
---

Ratings and stake limits are enforced by the contract, not the app.
The app explains them and previews them, but the numbers below are
computed on-chain at settlement.

## ELO ratings

- Every player starts at **1000**. A player with no record reads as
  1000 with zero wins, losses, draws, and matches played.
- The K-factor is **32**, set at contract initialization.
- Ratings are floored at **100**; no result takes a player below it.
- Only rated P2P matches change ratings. Bot games never do.

The contract uses integer arithmetic only. The expected score comes
from a fixed table in basis points (10,000 = 1.0), keyed by the
absolute rating gap:

| Rating gap | Expected score, higher-rated player |
| --- | --- |
| 0–99 | 5,000 bp (0.50) |
| 100–199 | 6,400 bp (0.64) |
| 200–299 | 7,600 bp (0.76) |
| 300–399 | 8,500 bp (0.85) |
| 400 and above | 9,100 bp (0.91) |

The lower-rated player's expected score is 10,000 minus the table
value. The update is:

```text
new rating = old rating + 32 × (actual − expected) / 10,000
```

where actual is 10,000 for a win, 5,000 for a draw, and 0 for a loss.
Integer division truncates toward zero, and the result is floored
at 100.

### Worked example: an upset win

A 1000-rated player beats a 1200-rated player. The gap is 200, so
the table gives the higher-rated player an expected score of 7,600 bp
and the underdog 10,000 − 7,600 = 2,400 bp.

```text
Underdog (1000): 32 × (10,000 − 2,400) / 10,000 = 24.32 → +24 → 1024
Favourite (1200): 32 × (0 − 7,600) / 10,000     = −24.32 → −24 → 1176
```

The underdog gains 24 points for the upset. For comparison, an even
match (1000 vs 1000) moves 16 points: 32 × (10,000 − 5,000) / 10,000
= 16, so the winner goes to 1016 and the loser to 984, and a draw
between equals changes nothing. A draw as the underdog still gains:
1000 drawing 1400 earns 32 × (5,000 − 900) / 10,000 = 13.12 → +13,
to 1013, while the favourite drops the mirror 13 to 1387.

## Rating brackets and stake caps

Stakes run from **1 USDC minimum to 10 USDC maximum**, set at
initialization (10,000,000 and 100,000,000 stroops; USDC has 7
decimals). On top of the global bounds, each player's rating bracket
caps how much they may stake, as a fraction of the 10 USDC maximum:

| Rating bracket | Stake cap |
| --- | --- |
| Below 1200 (including new players at 1000) | 25% → **2.5 USDC** |
| 1200–1399 | 50% → **5 USDC** |
| 1400–1599 | 75% → **7.5 USDC** |
| 1600 and above | 100% → **10 USDC** |

The cap is checked twice: against the creator's bracket at creation,
and against the acceptor's bracket at acceptance. The effective cap
on a match is therefore the lower-rated player's cap — neither side
can be pulled into a stake above what their bracket allows.

### Worked example: can a 1150 player accept a 4 USDC challenge?

A player rated 1150 sits in the below-1200 bracket, so their cap is
25% of 10 USDC = **2.5 USDC**. A 4 USDC challenge is above that cap,
so `accept_match` would fail with `StakeOutOfRange` — even if the
creator is rated 1600 and could stake 4 USDC themselves. The app
shows this before signing: the challenge card is disabled with
"stake above your cap of 2.5 USDC". The same player could accept any
challenge of 2.5 USDC or less, subject to the rating-gap rule.

## The 400-point rating gap

A match can only be accepted when the two ratings are **400 or less
apart**. A new player at 1000 can accept challenges from creators
rated up to 1400, but not from a 1450 creator — the gap of 450 fails
with `RatingGapTooLarge`, and the app disables the card with the
exact reason shown. Together with the stake caps, this keeps both
the competition and the money proportionate to each player's level.

## What the pot pays

Both players stake the same amount, so the pot is twice the stake.
The winner takes the whole pot. A draw splits it equally, with an
odd stroop going to light. There is no rake and no house cut: every
stroop staked is paid to one of the two players.
