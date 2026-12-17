---
title: Contract reference
description: Every CheckersGame public function, its parameters, caller, return type, errors, and events.
---

One contract, `CheckersGame`, owns the whole match lifecycle:
challenges, stake escrow, the clock, variant rules, settlement, and
ratings. It calls the USDC Stellar Asset Contract to pull stakes in
and pay winnings out. There are exactly twelve public functions.

:::note[Deployment status]
Deployed on Stellar testnet on 2026-12-17. Contract ID:
[`CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`](https://stellar.expert/explorer/testnet/contract/CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR). Admin: `GCAI7AQFPU5BGS7RCYYE7OS7SEI3PGS4HUNVN2J2X2LXXAVZRWHEYLR6`. Testnet USDC:
`CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`;
stakes 1–10 USDC; K-factor 32. Configuration in the app and backend
comes from environment variables — see
[Local setup](/developers/local-setup/).
:::

Every write function takes the acting address as its first argument
(Soroban has no `msg.sender`) and calls `require_auth()` on it, so
that address must be the transaction signer. All writes return
`Result<_, Error>`; the errors are listed at the end of this page.
Stakes are `i128` stroops — USDC has 7 decimals, so 1 USDC is
10,000,000 stroops.

## Functions at a glance

| Function | Caller | Returns |
| --- | --- | --- |
| `initialize(admin, usdc, min_stake, max_stake, k_factor)` | Admin, once | `()` |
| `create_match(creator, opponent, stake, seconds_per_move, variant)` | Creator | `u64` match ID |
| `accept_match(acceptor, match_id)` | Acceptor | `()` |
| `cancel_match(creator, match_id)` | Creator | `()` |
| `make_move(player, match_id, path)` | Player to move | `()` |
| `offer_draw(player, match_id)` | Either participant | `()` |
| `accept_draw(player, match_id)` | The other participant | `()` |
| `resign(player, match_id)` | Either participant | `()` |
| `claim_timeout(caller, match_id)` | Anyone | `()` |
| `get_match(match_id)` | Anyone (read) | `Match` |
| `get_rating(player)` | Anyone (read) | `u32` |
| `get_stats(player)` | Anyone (read) | `PlayerStats` |

## initialize

```rust
initialize(admin: Address, usdc: Address, min_stake: i128,
           max_stake: i128, k_factor: u32) -> Result<(), Error>
```

One-time setup, called by the deploy script; the app never calls it.
The admin must authorize, so nobody can front-run deployment and
point the contract at a fake token. Stores the config (with the
default rating hard-coded at 1000) and sets the next match ID to 1.
Fails with `AlreadyInitialized` on a second call and
`StakeOutOfRange` if `min_stake` is not positive or `max_stake` is
below it. The testnet deployment values are 1 USDC minimum, 10 USDC
maximum, K-factor 32.

## create_match

```rust
create_match(creator: Address, opponent: Option<Address>, stake: i128,
             seconds_per_move: u64, variant: Variant) -> Result<u64, Error>
```

Posts a challenge and pulls the creator's stake into escrow in the
same invocation. The creator is always light. `opponent` is
`Some(address)` for a direct challenge only that player may accept,
or `None` for an open challenge. Validates `seconds_per_move`
between 60 and 604,800 (`InvalidTimeControl`) and the stake within
the global bounds and the creator's
[bracket cap](/protocol/ratings-and-stakes/) (`StakeOutOfRange`).
Creates the match in `Open` status with the variant's starting board
and returns its ID. Emits `match_created` — note the event carries
no variant; indexers read it from `get_match`.

## accept_match

```rust
accept_match(acceptor: Address, match_id: u64) -> Result<(), Error>
```

Accepts an `Open` match (`MatchNotOpen` otherwise). The acceptor
must not be the creator (`NotParticipant`) and, on a direct
challenge, must be the named opponent (`NotInvitedOpponent`). The
rating gap must be at most 400 (`RatingGapTooLarge`) and the stake
must fit the acceptor's bracket cap (`StakeOutOfRange`). Pulls the
matching stake into escrow, marks the match `Active`, sets the
first mover from the variant — dark in English and Pool, light
otherwise — and sets `move_deadline` to now plus `seconds_per_move`.
Emits `match_accepted`.

## cancel_match

```rust
cancel_match(creator: Address, match_id: u64) -> Result<(), Error>
```

Cancels an `Open` match and refunds the creator's stake in full.
Only the creator may call it (`NotParticipant`); an active match
cannot be cancelled (`MatchNotOpen`). Emits `match_cancelled`.

## make_move

```rust
make_move(player: Address, match_id: u64, path: Vec<u32>) -> Result<(), Error>
```

Plays a move on an `Active` match. Only the player to move may call
it (`NotYourTurn`). `path` is the list of square indices visited —
two for a single step, more for a multi-jump chain, at most 32 —
validated against the match variant, including mandatory capture
(`CaptureRequired`) and each variant's capture-choice rule
(`InvalidMove` for anything else illegal). A draw offer that is 2 or
more moves old is cleared by the move. The turn passes and the
deadline resets. If the move wins — opponent has no pieces or no
legal move — the match settles immediately: pot paid, ratings
updated. Emits `move_made`, plus `match_finished` and two
`rating_updated` events on a winning move. Moving after the
deadline is accepted until a timeout is claimed.

## offer_draw

```rust
offer_draw(player: Address, match_id: u64) -> Result<(), Error>
```

Offers a draw on an `Active` match. Either participant may offer
(`NotParticipant` otherwise). The offer records the current move
count and stays valid for 2 moves. Emits `draw_offered`.

## accept_draw

```rust
accept_draw(player: Address, match_id: u64) -> Result<(), Error>
```

Accepts the opponent's draw offer while it is still valid. Fails
with `DrawNotOffered` when there is no offer or it has expired, and
`NotDrawOffer` when the caller is the player who offered. Splits
the pot equally (an odd stroop goes to light), updates both ratings
as a draw, and marks the match `Finished`. Emits `draw_accepted`,
`match_finished` with reason `draw`, and two `rating_updated`
events.

## resign

```rust
resign(player: Address, match_id: u64) -> Result<(), Error>
```

Resigns an `Active` match. Only a participant may resign
(`NotParticipant`). The opponent takes the pot and ratings update
as a win/loss. Emits `match_finished` with reason `resign` and two
`rating_updated` events.

## claim_timeout

```rust
claim_timeout(caller: Address, match_id: u64) -> Result<(), Error>
```

Claims a timeout win on an `Active` match once the current ledger
time is past `move_deadline` (`DeadlineNotPassed` before that).
Anyone may call it — the caller need not be a participant. The
player to move forfeits; the opponent takes the pot and ratings
update. Emits `match_finished` with reason `timeout` and two
`rating_updated` events.

## get_match

```rust
get_match(match_id: u64) -> Result<Match, Error>
```

Read-only. Returns the full match record, or `MatchNotFound` for an
unknown ID. This is the source of truth for a match; any index or
cache that disagrees with it is wrong.

## get_rating

```rust
get_rating(player: Address) -> Result<u32, Error>
```

Read-only. Returns the player's rating, or the default 1000 for a
player with no record.

## get_stats

```rust
get_stats(player: Address) -> Result<PlayerStats, Error>
```

Read-only. Returns rating, wins, losses, draws, and matches played
— rating 1000 and zero counts for a player with no record.

## Types

```rust
struct Config {
    admin: Address,
    usdc: Address,          // USDC Stellar Asset Contract
    min_stake: i128,        // stroops
    max_stake: i128,        // stroops
    k_factor: u32,          // 32
    default_rating: u32,    // 1000, hard-coded
}

enum MatchStatus { Open, Active, Finished, Cancelled }

enum Variant {
    English, International, Brazilian, Russian,
    Pool, Italian, Spanish, Turkish,
}

struct Match {
    id: u64,
    player_light: Address,              // the creator
    player_dark: Option<Address>,       // named opponent, then acceptor
    board: Bytes,                       // 64 or 100 squares, see below
    turn: Address,
    stake: i128,                        // stroops, per player
    status: MatchStatus,
    winner: Option<Address>,            // None unless finished with a winner
    seconds_per_move: u64,
    move_deadline: u64,                 // unix seconds; 0 while Open
    move_count: u32,
    draw_offered_by: Option<Address>,
    draw_offered_at_move: u32,
    variant: Variant,
}

struct PlayerStats {
    rating: u32,
    wins: u32,
    losses: u32,
    draws: u32,
    matches_played: u32,
}
```

The board is one byte per square: 64 squares for the 8×8 variants,
100 for International, index `row × width + col`. Values: 0 empty,
1 light man, 2 light king, 3 dark man, 4 dark king.

## Events

| Event | Fields |
| --- | --- |
| `match_created` | match_id, creator, opponent (or null), stake, seconds_per_move |
| `match_accepted` | match_id, acceptor |
| `match_cancelled` | match_id |
| `move_made` | match_id, player, path |
| `draw_offered` | match_id, player |
| `draw_accepted` | match_id |
| `match_finished` | match_id, winner (or null), reason (`win` / `draw` / `resign` / `timeout`) |
| `rating_updated` | player, old_rating, new_rating |

`rating_updated` is emitted twice per settlement, once per player.
There is no contract function that lists open matches; that list
comes from the backend indexer subscribing to these events — see
[Architecture](/developers/architecture/).

## Errors

| Code | Name | Meaning |
| --- | --- | --- |
| 1 | `AlreadyInitialized` | `initialize` called twice |
| 2 | `NotInitialized` | Any call before `initialize` |
| 3 | `MatchNotFound` | Unknown match ID |
| 4 | `MatchNotOpen` | Accept/cancel on a match that is not `Open` |
| 5 | `MatchNotActive` | Play action on a match that is not `Active` |
| 6 | `NotYourTurn` | `make_move` by the player not to move |
| 7 | `NotParticipant` | Caller is not a player in this match (or the creator accepting their own challenge) |
| 8 | `NotInvitedOpponent` | Direct challenge accepted by someone else |
| 9 | `RatingGapTooLarge` | Ratings more than 400 points apart |
| 10 | `InvalidMove` | Path is not a legal move in this variant |
| 11 | `CaptureRequired` | A capture exists and the move does not take it |
| 12 | `StakeOutOfRange` | Stake outside global bounds or the caller's bracket cap |
| 13 | `StakeMismatch` | Reserved; no current code path raises it |
| 14 | `DrawNotOffered` | No draw offer, or the offer has expired |
| 15 | `NotDrawOffer` | Accepting your own draw offer |
| 16 | `DeadlineNotPassed` | Timeout claimed before the deadline |
| 17 | `InvalidTimeControl` | `seconds_per_move` outside 60–604,800 |
| 18 | `RatingFloor` | Reserved; ratings floor at 100 instead of erroring |
