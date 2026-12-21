We roll `n` dice with `k` faces each and count the ordered outcomes whose sum is `target`, modulo `10^9 + 7`. With `n, k <= 30` there are up to `30^30` outcomes - the naive trap is enumeration - but `target <= 1000` bounds the sums, which is exactly the shape a DP wants.

## The key observation

Look at the last die: if it shows `h`, the first `n - 1` dice must sum to `target - h`. That gives a recurrence over (dice used, sum so far), with the base case of zero dice and sum zero having exactly one way.

## Approach

- `f[0][0] = 1`, everything else `0`.
- For each die count `i` from 1 to `n` and each sum `j` from 1 to `min(i * k, target)`:
- For each face `h` from 1 to `min(j, k)`, add `f[i-1][j-h]` to `f[i][j]`, reducing modulo `10^9 + 7`.
- Return `f[n][target]`.

```text
f[0][0] = 1
for i = 1 .. n:
    for j = 1 .. min(i * k, target):
        for h = 1 .. min(j, k):
            f[i][j] = (f[i][j] + f[i-1][j-h]) % MOD
return f[n][target]
```

`f[i][j]` counts ordered rolls of `i` dice summing to `j`, by the last-die decomposition: every such roll has a unique last face `h`, and the prefix is counted in `f[i-1][j-h]`, so the sum is a disjoint partition. The bounds are pure pruning - a sum of `i` dice is at most `i * k`, a face is at most `k`, and sums above `target` can never come back down - so they do not change the result. The answer is `f[n][target]`, and reducing modulo at each addition is valid because addition commutes with the modulus.

## Complexity

- **Time:** `O(n * target * k)` - three nested loops, about `9 * 10^5` operations at the limits.
- **Space:** `O(n * target)` for the table; a rolling array over `i` reduces it to `O(target)`.

## Edge cases

- `target < n` or `target > n * k`: impossible, returns 0 (the loops naturally produce it).
- `k = 1`: only the all-ones roll exists, returns 1 iff `target == n`.
- `n = 1`: returns 1 if `1 <= target <= k`, else 0.
- Large results overflow without the modulus, so it is applied at every addition.
