You are given `n` piles of coins and must take exactly `k` coins in total. A coin can only be removed when it is on top of its pile, so choosing from a pile is a commitment: to reach the third coin you must also take the first two. The naive traps are greedily grabbing the largest visible coin - wrong, because a small top coin can hide a huge one underneath - and enumerating every way to distribute `k` over `n` piles. The constraints are the hint: `k <= 2000` and at most 2000 coins overall, so a knapsack-style DP over piles and coin count stays small.

## The key observation

If you take `h` coins from pile `i`, they are forced to be the top `h`, so their total value is the prefix sum `p_i[h]` with `p_i[0] = 0`. Each pile is therefore a menu of options `(h, p_i[h])` for `h = 0..len(pile)`, and the task becomes picking one option per pile whose sizes fit in the budget.

## Approach

The reference fills `f[i][j]`, the best value using **at most** `j` coins from the first `i` piles, with `f[0][j] = 0`. For pile `i` it first builds prefix sums `s`, then for every capacity `j` and every option `h` with `h <= j` relaxes `f[i][j] = max(f[i][j], f[i-1][j-h] + s[h])`. The option loop breaks once `h > j`, and because the table starts at zero, leaving part of the budget unused is allowed. The answer is `f[n][k]`.

```text
s[0] = 0, s[h] = s[h-1] + pile_i[h-1]
f[0][j] = 0 for j = 0..k
for i = 1..n:
    for j = 0..k:
        f[i][j] = 0
        for h = 0..len(pile_i):
            if h > j: break
            f[i][j] = max(f[i][j], f[i-1][j-h] + s[h])
return f[n][k]
```

By induction on `i`, `f[i][j]` is the maximum value of a selection from the first `i` piles using at most `j` coins: a selection takes some `h` from pile `i` - necessarily its top `h`, worth `s[h]` - and at most `j-h` from the rest, which the recurrence covers, or it takes none. Every coin value is positive, so a best selection using at most `k` coins can always be extended to exactly `k` coins as long as `k` does not exceed the total number of coins, and extension only increases value. Hence `f[n][k]` is also the exact-`k` optimum.

## Complexity

- **Time:** `O(k * total coins)` in the worst case - each pile costs `O(k * min(k, len(pile)))` and the lengths sum to at most 2000 - which is a few million inner steps.
- **Space:** `O(n * k)` for the table; only row `i-1` is read, so it can be rolled to `O(k)`.

## Edge cases

- `k` equal to the total number of coins: every coin is taken.
- A pile longer than `k`: options past `k` are never reached thanks to the `h > j` break.
- A single pile: the answer is the sum of its top `min(k, len)` coins.
- `k = 0` (outside the stated constraints) returns 0.
- Piles of length one: the DP degenerates to picking the `k` largest single coins, which is correct.
- All values positive: no negative-infinity sentinels are needed.
