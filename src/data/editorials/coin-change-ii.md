Count the combinations of unlimited coins from `coins` that sum to `amount`, where order does not matter - `2+2+1` and `2+1+2` are the same combination. The naive traps are exponential recursion over coin choices and, more subtly, the one-dimensional loop with the amount outside and coins inside: that counts ordered sequences (permutations), which is the answer to a different problem. The reference solution instead builds a table over coin types, which makes each combination counted exactly once.

## The key observation

Fix an order on the coin types. Every combination can be classified by whether it uses the last coin type at least once: if not, it is a combination of the earlier types; if yes, removing one copy of that coin leaves a combination - possibly using that coin again - of the remaining amount. Because the classification is by coin type rather than by position, no ordering information is ever created.

## Approach

- Let `f[i][j]` be the number of combinations of the first `i` coin types summing to `j`, with `f[0][0] = 1` (the empty combination) and all other entries 0.
- For each coin type `i` (1-based) with value `x`, for every amount `j`: `f[i][j] = f[i-1][j]`, plus `f[i][j - x]` when `j >= x`.
- Return `f[m][amount]`.

```text
m = len(coins)
f = (m + 1) x (amount + 1) table of zeros
f[0][0] = 1
for i in 1..m:
    x = coins[i - 1]
    for j in 0..amount:
        f[i][j] = f[i - 1][j]
        if j >= x:
            f[i][j] += f[i][j - x]
return f[m][amount]
```

The invariant is that `f[i][j]` equals the number of multisets of the first `i` coin types summing to `j`. The base is exact: with no coins only 0 is reachable, by the empty combination. The transition partitions the combinations by whether they contain coin `i`, two disjoint cases, and each case maps to a state already known to be correct - the first copy of coin `i` is removed for the second case, and unlimited supply is why the same row `i` is used rather than `i-1`. By induction the final cell is the number of combinations of all coins summing to `amount`.

## Complexity

- **Time:** `O(m * amount)` - one transition per table cell.
- **Space:** `O(m * amount)`; since row `i` needs only row `i-1` and itself, a rolling one-dimensional array reduces it to `O(amount)`.

## Edge cases

- `amount = 0`: the empty combination counts once, returned from `f[m][0] = 1`.
- No combination reaches the amount: returns 0 (example 2).
- A single coin equal to the amount: returns 1 (example 3).
- Coins larger than the amount: they contribute only via `f[i-1][j]`.
- The statement guarantees the answer fits a signed 32-bit integer, though languages without that guarantee may prefer a wider accumulator.
- Distinct denominations are guaranteed, so the coin-type partition is unambiguous.
