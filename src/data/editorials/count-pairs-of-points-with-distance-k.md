We are given up to 50,000 points and must count pairs `(i, j)` with `i < j` whose distance `(x1 XOR x2) + (y1 XOR y2)` equals `k`. Comparing every pair is the naive trap: about `1.25 * 10^9` pairs. The key is that `k <= 100` is tiny, so there are only `k + 1` ways to split it between the two coordinates.

## The key observation

For a pair at distance `k`, let `a = x1 XOR x2` and `b = y1 XOR y2`. Both are non-negative and `a + b = k`, so `a` is one of `0..k` and `b = k - a`. Fixing the second point `(x2, y2)`, the first point must be `(x2 XOR a, y2 XOR b)` because XOR is its own inverse. A hash map of already-seen points turns each of the `k + 1` candidates into an `O(1)` lookup.

## Approach

- Keep a `Counter` of points seen so far and `ans = 0`.
- For each point `(x2, y2)` in input order, loop `a` from `0` to `k`, compute the candidate `(x2 XOR a, y2 XOR (k - a))`, and add its stored count.
- Insert the current point into the counter.
- Return `ans`.

```text
cnt = empty Counter
ans = 0
for (x2, y2) in coordinates:
    for a in 0 .. k:
        b = k - a
        ans += cnt[(x2 XOR a, y2 XOR b)]
    cnt[(x2, y2)] += 1
return ans
```

Every counted candidate satisfies `x1 XOR x2 = a` and `y1 XOR y2 = b` with `a + b = k`, so its distance is exactly `k`; and it was inserted earlier, so the pair respects `i < j`. Conversely, for any valid pair with `i < j`, when the loop reaches `j` the point `i` is already in the map and `a = xi XOR xj` is one of the enumerated splits, so the pair is counted. Each unordered pair is counted exactly once, at its later endpoint, and storing counts (rather than a set) handles duplicate coordinates.

## Complexity

- **Time:** `O(n k)` - `k + 1` lookups per point, with `k <= 100`.
- **Space:** `O(n)` for the counter of distinct points.

## Edge cases

- `k = 0`: only identical points pair; the single split `a = b = 0` looks up the same coordinate, and the counter turns `m` copies into `m * (m - 1) / 2` pairs.
- Duplicate points with `k > 0`: handled by the counter, each earlier copy counted separately.
- `n = 2`: one pair at most.
- XOR with `a` can produce values beyond the coordinate limit (e.g. `5 XOR 100`); such keys simply are not in the map.
- The answer can reach `C(50000, 2) ~ 1.25 * 10^9`; accumulate in a 64-bit integer to be safe.
