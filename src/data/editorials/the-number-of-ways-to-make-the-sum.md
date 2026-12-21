You have unlimited coins of value 1, 2 and 6, but only two coins of value 4, and you must count the unordered multisets that sum to `n`, modulo `10^9 + 7`. With `n` up to `10^5`, the naive trap is enumerating coin combinations - choosing counts of 1s, 2s and 6s is quadratic or worse - or counting ordered sequences and overcounting `[2, 3]` against `[3, 2]`. Treating the 4 as unlimited is the other classic mistake: it counts multisets with three or more 4s that the problem forbids.

## Approach

Split on how many 4s are used. At most two appear, so the answer is the sum of three coin-change counts with the unlimited coins `{1, 2, 6}`: ways to make `n`, `n - 4` (one 4) and `n - 8` (two 4s). Let `f[j]` be the number of multisets of 1, 2 and 6 summing to `j`. The standard unbounded-knapsack loop - coin outer, sum inner ascending - computes it: each multiset is built in exactly one order because coins are processed one at a time, so `{1, 1, 2}` is counted once, not three times.

```text
f[0..n] = 0
f[0] = 1
for x in [1, 2, 6]:
    for j = x .. n:
        f[j] = (f[j] + f[j - x]) mod (10^9 + 7)
ans = f[n]
if n >= 4: ans = (ans + f[n - 4]) mod (10^9 + 7)
if n >= 8: ans = (ans + f[n - 8]) mod (10^9 + 7)
return ans
```

Every multiset has a unique number of 4-coins (0, 1 or 2) and a unique multiset of remaining coins, so the three terms partition all valid answers with no overlap. The DP invariant is that after processing coins up to `x`, `f[j]` is the number of multisets of those coins summing to `j`: the transition either excludes `x` (the old `f[j]`) or adds one more `x` (`f[j - x]`), and since `j - x < j` was already updated in this pass, any multiplicity of `x` is allowed. Ascending `j` is what makes the coin unbounded; descending would give the 0/1 variant.

## Complexity

- **Time:** `O(n)` - three linear passes over at most `n + 1` states.
- **Space:** `O(n)` for the DP array, which also answers the lookups `f[n - 4]` and `f[n - 8]`.

## Edge cases

- `n = 1, 2, 3`: no 4 fits, so the answer is just `f[n]`.
- `n = 4`: `f[4] + f[0]` = 3 + 1 = 4 (three ways with 1s and 2s, plus a single 4).
- `n = 5`: `f[5] + f[1]` = 3 + 1 = 4.
- `n = 8`: both 4s can appear, so all three terms contribute.
- `n = 12`: `f[12] + f[8] + f[4] = 22`, matching the example.
- Large answers: the modulo is applied at every addition, so intermediate values stay below `2 * (10^9 + 7)`.
