There are `n` piles of coins, `n <= 4` and each pile has at most 10 coins. Each move takes one or two coins from a single pile, and we want the minimum number of moves to clear everything. The naive traps are greedy strategies over the largest pile and dynamic programming over the joint state - both are wasted effort because a move never spans piles, so the piles cannot interact at all.

## The key observation

A move touches exactly one pile, so the total number of moves is the sum of the moves spent on each pile. A pile of `x` coins needs at least `ceil(x/2)` moves because each move removes at most two, and exactly that many suffice: take two while at least two remain, then one if needed. Each pile is independent and its exact cost is `(x + 1) // 2`.

## Approach

Sum `(x + 1) // 2` over all piles.

```text
return sum((x + 1) // 2 for x in coins)
```

For one pile the lower bound is `ceil(x/2)` and the pairing strategy meets it, so the per-pile cost is exact. Summing exact per-pile costs is exact for the whole table because no move helps two piles at once: any global schedule projects to a per-pile schedule, and any collection of per-pile schedules can be interleaved. Interleaving changes nothing since the moves are independent.

## Complexity

- **Time:** `O(n)` - one constant-time expression per pile.
- **Space:** `O(1)`.

## Edge cases

- `x = 1`: one move.
- `x = 2`: one move (take both).
- Odd piles waste a move on a single coin: `x = 3` needs 2.
- `[4,2,1]`: `2 + 1 + 1 = 4` moves.
- `[10,10,10,10]`: 20 moves.
- `n = 1`: the single pile's cost.
- All even sizes: `sum(x)/2`.
