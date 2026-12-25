# Coin change (minimum coins)

Given coin denominations and a target amount, find the **fewest coins** that sum to
the amount. Greedy "take the largest coin first" is wrong in general, so a bottom-up
table explores both branches of every decision: skip the coin, or use it and pay one.

## Operations

- **table** — fill `dp[i][a] = min(dp[i-1][a], dp[i][a-coin] + 1)` row by row over
  the coin types; ∞ marks an amount that is unreachable with the coins so far.
- **answer** — read the bottom-right cell `dp[coins][amount]`, the minimum for the
  full set of coins.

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