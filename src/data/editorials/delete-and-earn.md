You may repeatedly pick a value `v`, earn it, and lose every remaining `v-1` and `v+1`. The array has up to `2 * 10^4` entries with values up to `10^4`. The naive trap is simulating deletions or enumerating which values to take: the operation looks like a removal game, but the order never actually matters. What matters is that taking one copy of `v` already forbids its neighbours, so there is no reason not to take every copy of `v`.

## The key observation

If an optimal plan takes one copy of `v`, it can take all copies: the neighbours are already gone, and each extra copy adds `v` points. So each distinct value is an all-or-nothing choice with weight `v * count(v)`, and choosing `v` excludes `v-1` and `v+1`. That is a weighted independent set on a path over the value line - exactly the House Robber recurrence.

## Approach

- Find the maximum value `M`.
- Build `total[v] = v * count(v)` for every `v` up to `M`; values that never appear keep weight `0`.
- Run the two-state DP: `take[v] = skip[v-1] + total[v]` and `skip[v] = max(take[v-1], skip[v-1])`.
- Return `max(take[M], skip[M])`.

The reference's rolling version is the same recurrence in two variables: `cur = max(first + total[i], second)`, then shift `first, second = second, cur`.

```text
M = max(nums)
total = [0] * (M + 1)
for x in nums: total[x] += x

take = 0
skip = 0
for v in 1 .. M:
    take, skip = skip + total[v], max(take, skip)
return max(take, skip)
```

After processing values up to `v`, `take` is the best earning with `v` chosen and `skip` the best with `v` not chosen. The invariant holds by induction: choosing `v` adds its whole weight but forbids `v-1`, so it can only extend the skip state; not choosing `v` takes the better of the two previous states. Since every feasible plan corresponds to a subset of values with no two consecutive and earns exactly the sum of their weights, the final maximum is optimal. Zero-weight values neither help nor hurt, so iterating through absent values is harmless.

## Complexity

- **Time:** `O(n + M)` - one pass to count, then `M <= 10^4` DP steps.
- **Space:** `O(M)` for the totals array; the rolling DP itself is `O(1)`.

## Edge cases

- One element: take it.
- Duplicates are counted together: `[2, 2]` gives `4`.
- Values at distance two or more are independent: `[1, 3]` gives `4`.
- Consecutive values compete: `[2, 3]` gives `3`.
- `[3, 4, 2]` gives `6` (take `4` and `2`), and `[2, 2, 3, 3, 3, 4]` gives `9` (all threes).
- Maximum totals are about `2 * 10^8`, which fits comfortably in a 32-bit signed integer.
