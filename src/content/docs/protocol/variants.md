---
title: The eight variants
description: English, International, Brazilian, Russian, Pool, Italian, Spanish, and Turkish — boards, captures, kings, crowning, and first movers.
---

The challenger picks the variant when creating a match, and it is
stored on the match. Every move is validated against that variant's
rules by the contract. Captures are mandatory in every variant, and
a multi-jump is submitted as one move — a path of squares. You win
by capturing all of the opponent's pieces or by leaving them with no
legal move. A draw happens only by mutual agreement.

The creator always plays light. Who moves first follows each
variant's tradition: **dark in English and Pool** (so the acceptor
moves first there), **light in the other six**.

## At a glance

| Variant | Board | Pieces each | Men capture | Kings | Capture choice | First mover |
| --- | --- | --- | --- | --- | --- | --- |
| English | 8×8 | 12 | Forward only | One square diagonally | Any route | Dark |
| International | 10×10 | 20 | All four diagonals | Flying | Most pieces | Light |
| Brazilian | 8×8 | 12 | All four diagonals | Flying | Most pieces | Light |
| Russian | 8×8 | 12 | All four diagonals | Flying | Any route | Light |
| Pool | 8×8 | 12 | All four diagonals | Flying | Any route | Dark |
| Italian | 8×8 | 12 | Forward only | One square diagonally | Strict priority | Light |
| Spanish | 8×8 | 12 | Forward only | Flying | Most pieces | Light |
| Turkish | 8×8, all squares | 16 | Orthogonally | Flying like rooks | Most pieces | Light |

Diagonal variants play on the dark squares only. Turkish uses all
64 squares and moves orthogonally.

## Captured pieces and crowning

In the diagonal variants, captured pieces stay on the board —
blocking squares — until the jump chain ends, and no piece may be
jumped twice in one chain. This matches the WCDF rules (Rules
1.19–1.20). Turkish is the exception: captured pieces are removed at
once, which can open further jumps in the same chain.

What happens when a man reaches the back rank in the middle of a
capture chain differs by variant:

- **Crowned, move ends** — English, Italian, Spanish.
- **Keeps capturing as a man**, crowned only if the move ends on the
  back rank — International, Brazilian, Pool.
- **Crowned at once, keeps capturing as a king** — Russian, Turkish.

## Variant notes

### English / American

8×8, 12 pieces each, dark squares only. Men move and capture forward
only. Kings move one square diagonally in any direction. Any capture
route is allowed — there is no obligation to take the longest chain.
Dark moves first.

### International

The 10×10 game, 20 pieces each, board stored as 100 squares. Men
move forward but capture in all four diagonal directions. Kings fly
any distance diagonally. You must take the capture that removes the
most pieces. Light moves first.

### Brazilian

International rules on an 8×8 board with 12 pieces each: four-way
man captures, flying kings, majority capture. Light moves first.

### Russian

8×8, 12 pieces each. Men capture in all four diagonal directions and
kings fly, but any capture route is allowed. A man reaching the back
rank mid-chain is crowned at once and continues the chain as a king,
which makes long combinations possible. Light moves first.

### Pool

8×8, 12 pieces each. Men capture in all four diagonal directions,
kings fly, any capture route allowed. A man reaching the back rank
mid-chain keeps capturing as a man. Dark moves first.

### Italian

8×8, 12 pieces each. Men move and capture forward only, and kings
move one square diagonally. Captures follow a strict priority, in
order: take the most pieces; if tied, the capture must be made by a
king if possible; then the most kings captured; then the line that
meets a king first. Light moves first.

### Spanish

8×8, 12 pieces each. Men move and capture forward only, but kings
fly. You must take the capture that removes the most pieces, with
ties broken by the most kings captured. Light moves first.

### Turkish

8×8 using all 64 squares, 16 pieces each. Pieces move
orthogonally: men forward and sideways, never backward; kings fly
like rooks. You must take the capture that removes the most pieces,
and captured pieces are removed immediately, which can open further
jumps in the same chain. Light moves first.

## Board encoding

For developers: the contract stores the board as bytes, one per
square — 64 squares for the 8×8 variants, 100 for International.
Index is `row × width + col`. Square values are 0 empty, 1 light
man, 2 light king, 3 dark man, 4 dark king. See the
[contract reference](/contract/reference/) for the full `Match`
type.
