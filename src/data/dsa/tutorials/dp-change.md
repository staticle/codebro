# Coin change (minimum coins)

Given coin denominations and a target amount, find the **fewest coins** that sum to
the amount. Greedy "take the largest coin first" is wrong in general, so a bottom-up
table explores both branches of every decision: skip the coin, or use it and pay one.

## Controls

- **Amount** — the target. Blank means `6`; clamped to 0…20 so the table stays
  legible (UBC caps its own field at 30).
- **Coin set** — UBC's two preset denominations, `[1, 5, 10, 25]` and
  `[1, 4, 6, 10]`, plus the worked example `[1, 3, 4]` the quiz narrates.

Every operation reads both controls, so the same recurrence runs over any set.

## Operations

- **table** — fill `dp[i][a] = min(dp[i-1][a], dp[i][a-coin] + 1)` row by row over
  the coin types; ∞ marks an amount that is unreachable with the coins so far.
- **answer** — read the bottom-right cell `dp[coins][amount]`, the minimum for the
  full set of coins.
- **recursive** — walk the naive `change(6)` call tree: the root tries every coin,
  sibling branches re-search the same amounts, and one branch wins with two coins
  of 3.
- **memo** — the same recurrence written top-down: `memoise(a)` returns a
  cached answer when one exists, so each amount is solved once and the panel
  shows the memo filling as the recursion descends. Same result as **table**,
  opposite direction of travel.
- **greedy** — the counterexample: repeatedly take the largest coin that fits
  (4, then 1, 1) pays **3 coins** for amount 6, where the table finds 3 + 3 = 2.
  Largest-first is not optimal once denominations are arbitrary.

```text
coins = {1, 3, 4}, amount = 6
dp[0] = [0, ∞, ∞, ∞, ∞, ∞, ∞]
dp[1] = [0, 1, 2, 3, 4, 5, 6]   // coin 1 alone
dp[2] = [0, 1, 2, 1, 2, 3, 2]   // coin 3 helps
dp[3] = [0, 1, 2, 1, 1, 2, 2]   // coin 4 helps → dp[3][6] = 2 (3 + 3)
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(amount × coins) |
| space | O(amount × coins) |

## Applications

Minimum-coin payment, stair climbing with variable step costs and the unbounded
knapsack all share this "fewest pieces to reach a target" recurrence.