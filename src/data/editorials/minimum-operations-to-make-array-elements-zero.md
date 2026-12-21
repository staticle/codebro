For each query `[l, r]`, form the array of every integer from `l` to `r` inclusive. One operation picks two elements and replaces each with `floor(value / 4)`. Return the minimum number of operations to zero the whole array, summed over all queries. There can be `10^5` queries and ranges span up to `10^9` values, so materializing an array is impossible. Two traps: assuming each operation divides only one number (that would suggest the answer is the total number of divisions), and ignoring that a single huge element forces many operations even when it has nothing to pair with.

## The key observation

A value `v` reaches 0 after exactly `c(v) = floor(log_4 v) + 1` divisions by 4 - its number of base-4 digits. Each operation divides at most two elements, so with `S` total divisions needed any plan costs at least `ceil(S / 2)`. And one element can be divided at most once per operation, so the plan also costs at least `max c(v)`. Both bounds are achievable by pairing elements that still need divisions, using already-zero elements as fillers when only one is left, so the answer is `max(ceil(S / 2), max c(v))`.

## Approach

The reference solution precomputes a prefix sum `f(x) = sum(c(v) for v in 1..x)` by levels: numbers in `[4^(i-1), 4^i - 1]` need exactly `i` divisions, so each level contributes `count * i`.

For a query, `S = f(r) - f(l - 1)`. Because `c` is non-decreasing, the hardest element is `r`, and `max c(v) = c(r) = f(r) - f(r - 1)`. The query contributes `max((S + 1) // 2, c(r))`.

```text
f(x):
    res = 0
    p = 1
    i = 1
    while p <= x:
        cnt = min(p * 4 - 1, x) - p + 1
        res += cnt * i
        i += 1
        p *= 4
    return res

ans = 0
for (l, r) in queries:
    s = f(r) - f(l - 1)
    mx = f(r) - f(r - 1)
    ans += max((s + 1) // 2, mx)
return ans
```

The lower bounds are forced: each operation performs at most two divisions in total, and at most one on any particular element. For the upper bound, keep pairing elements that still need work; if only one remains, pair it with an element already at zero, which stays zero under division. A schedule with exactly `max(ceil(S/2), max c)` operations exists because that many operations provide at least `S` division slots and at least `max c` slots for the busiest element. The prefix function counts each `v` exactly once per base-4 level it spans, which matches `c(v)`.

## Complexity

- **Time:** `O(q log_4 maxR)` - at most ~15 levels per query.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Query at a power of 4, e.g. `[3, 4]`: `c(3) = 1`, `c(4) = 2`, `S = 3`, answer `max(2, 2) = 2`.
- A single dominant element: `[64, 64]` needs 4 operations for `64` alone, so the maximum term wins.
- `l = 1`: `f(0) = 0` handles the boundary.
- Many small values: the `ceil(S/2)` term wins.
- Sum of answers can be ~`10^15`, so use 64-bit arithmetic.
- `f` itself exceeds 32 bits for `x = 10^9`.
