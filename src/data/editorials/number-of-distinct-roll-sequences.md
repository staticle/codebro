Roll a six-sided die `n` times and count the sequences where every adjacent pair has gcd `1` and equal values are at least three rolls apart (`abs(i - j) > 2`). With `n` up to 10^4, enumerating the 6^n sequences is hopeless. The useful structure is that both rules are local: whether a new roll is legal depends only on the previous two values - the immediate predecessor (for gcd and for "not equal") and the one before it (for the distance-2 rule). That makes a DP over the last two rolls sufficient.

## Approach

- Let `dp[k][i][j]` be the number of valid sequences of length `k` whose last two rolls are `i + 1` then `j + 1`, with `i, j` in `0..5`.
- Base `k = 2`: `dp[2][i][j] = 1` for each pair with `gcd(i + 1, j + 1) == 1` and `i != j`.
- For `k >= 3`, a state `(i, j)` is only extended if it is itself valid (`gcd(i + 1, j + 1) == 1`, `i != j`). It receives from every previous state `(h, i)` where `gcd(h + 1, i + 1) == 1`, `h != i` (adjacent values differ) and `h != j` (the new value differs from the roll two positions back).
- The answer is the sum of `dp[n][i][j]` modulo `10^9 + 7`; `n = 1` is the special case `6`.

```text
if n == 1: return 6
dp[2][i][j] = 1  for i != j and gcd(i+1, j+1) == 1
for k in 3..n:
    for i, j in 0..5:
        if gcd(i+1, j+1) == 1 and i != j:
            for h in 0..5:
                if gcd(h+1, i+1) == 1 and h != i and h != j:
                    dp[k][i][j] += dp[k-1][h][i]
return sum(dp[n][i][j]) mod 1e9+7
```

The state is a sufficient statistic: every constraint mentions at most the last two rolls, so two prefixes with the same last two values have exactly the same legal continuations. By induction on `k`, `dp[k][i][j]` counts precisely the valid sequences ending in `(i, j)`: the base filters the length-2 cases, and the transition appends `j` while re-checking the old adjacent pair, the new adjacent pair (through the outer condition), adjacent inequality, and the distance-2 inequality. Each valid sequence maps to exactly one chain of states, and each chain produces one sequence, so the sum over final states is the exact total.

## Complexity

- **Time:** `O(n · 6^3) = O(n)` - 36 states with at most 6 predecessors each, for `n` layers.
- **Space:** `O(36n)` as written (all layers are kept); keeping only the previous layer reduces it to `O(1)`.

## Edge cases

- `n = 1`: any of the six rolls is valid, answer `6`.
- `n = 2`: pairs with coprime, distinct values, answer `22`.
- `n = 3`: answer `66`.
- Value `1` is coprime with everything, so it participates in the most transitions.
- Equal values at distance exactly 2 are excluded by `h != j`, at distance 1 by `i != j`; distance 3 or more is allowed.
- All counts are reduced modulo `10^9 + 7` to avoid overflow.
