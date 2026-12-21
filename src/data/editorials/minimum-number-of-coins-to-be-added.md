You have an array `coins` and an integer `target`. A value is obtainable if some subsequence of the coins sums to it. Add the minimum number of coins of any value so that every integer in `[1, target]` becomes obtainable. Both `coins.length` and `target` can reach 10^5, so a subset-sum DP over all coins is far too slow; the answer comes from a greedy that tracks one number, the smallest value not yet guaranteed obtainable.

## The key observation

Suppose every value in `[0, s-1]` is obtainable and nothing larger is guaranteed. Then:

- A sorted coin `c <= s` can be taken for free: every value in `[c, s+c-1]` is `c` plus an obtainable value in `[0, s-1]`, so coverage grows to `[0, s+c-1]`.
- If the next coin is larger than `s` (or no coin remains), `s` itself is unobtainable. No existing coin can help, so some coin of value at most `s` must be added. Adding exactly `s` doubles coverage to `[0, 2s-1]`, which is the best any allowed value can do.

## Approach

```text
sort(coins)
s = 1          # all values 0 .. s-1 are obtainable
added = 0
i = 0
while s <= target:
    if i < len(coins) and coins[i] <= s:
        s += coins[i]
        i += 1
    else:
        s *= 2   # add a coin of value s
        added += 1
return added
```

The loop stops as soon as `s > target`, because coverage `[0, s-1]` then contains `[1, target]`.

The invariant is that `[0, s-1]` is obtainable using the coins consumed so far plus the coins added so far. Initially `s = 1` and only 0 is trivially obtainable. Consuming a coin `c <= s` preserves the invariant by the interval argument above. Adding a coin of value `s` extends it to `[0, 2s-1]`.

For minimality, consider any step where the next coin exceeds `s`. Any valid solution must make `s` obtainable, and only coins of value at most `s` can contribute to that sum. If it adds a coin of value `v <= s`, coverage becomes at most `s + v <= 2s`, so replacing that choice with `s` never makes the solution worse. Hence the greedy choice is safe, and each addition is necessary. Since `s` at least doubles per addition, there are at most `O(log target)` of them.

## Complexity

- **Time:** `O(n log n)` for sorting, then `O(n + log target)` for the loop.
- **Space:** `O(1)` beyond the sort.

## Edge cases

- No coin of value 1: the first addition is 1.
- `coins = [1,1,1], target = 20`: adds 4, 8, 16 - three coins.
- `target` already covered by the given coins: zero additions.
- Duplicate coins: each is consumed separately.
- A coin larger than the current `s`: it waits until `s` grows past it.
- `target = 1` with `coins = [1]`: the loop never runs, answer 0.
