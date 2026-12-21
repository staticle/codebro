Rotate `nums` left by `k` and score the result: one point for every position `p` whose value is $\le p$. Return the smallest `k` achieving the maximum score. With $n$ up to $10^5$, rescoring every rotation costs $O(n^2)$ - too slow. The reference computes all $n$ scores at once by tracking each element's contribution as a range over `k`.

## The key observation

Fix an element: original index `i`, value `v`. After rotating by `k` it lands at position

$$p = (i - k) \bmod n,$$

and it scores exactly when $v \le p$. As `k` grows, `p` walks backward around the circle, so the scoring values of `k` form one cyclic interval. Solving $v \le (i-k) \bmod n$ gives

$$k \in [\,(i+1) \bmod n,\; (i - v + 1) \bmod n\,)$$

cyclically. The left end is `l = (i + 1) % n` (element at the last position, `p = n-1`) and the right end is `r = (n + i + 1 - v) % n` (`p = v`). Each element adds one point to every rotation in `[l, r)`.

## Approach

1. Allocate a difference array `d` of length `n`.
2. For each `i, v`, compute `l` and `r` as above, then `d[l] += 1` and `d[r] -= 1`.
3. Sweep `k` from `0` to `n-1`, accumulating `d[k]` into a running sum.
4. Whenever the running sum strictly exceeds the best seen, record `k`.

When `l < r`, step 2 is an ordinary range add and the running sum at `k` is exactly that element's indicator. When `l >= r` the interval wraps, and the running sum equals the indicator minus 1 at *every* `k` (for `v = 0` the interval is the entire circle and the updates cancel). The offsets are per-element constants that do not depend on `k`, so the ordering of rotations by running sum is identical to the ordering by true score. The strict `>` keeps the smallest `k` among ties.

```text
n = len(nums)
d = [0] * n

for i, v in nums:
    l = (i + 1) % n
    r = (n + i + 1 - v) % n
    d[l] += 1
    d[r] -= 1

best = -1, ans = n, score = 0
for k in 0..n-1:
    score += d[k]
    if score > best:
        best = score
        ans = k
return ans
```

For a fixed element the derived interval contains exactly the rotations where its new position is at least its value. Summing the intervals gives the true score for every `k`. The difference-array sweep reproduces that sum up to a constant that is independent of `k`, so its maximum is attained at the same rotations.

## Complexity

- **Time:** $O(n)$ - one pass to build the difference array, one to sweep it.
- **Space:** $O(n)$ for the difference array (the scores themselves are never stored).

## Edge cases

- `n = 1`: `l == r`, the updates cancel, and `0` is returned.
- `v = 0`: the element scores at every rotation; its interval is the full circle, handled by the constant-offset behavior.
- `v = n - 1`: it scores only when it reaches the last position, a single rotation.
- Ties for the maximum: the first (smallest) `k` is kept.
- `k = 0`: included in the sweep like any other rotation, so "no rotation" can win.
- Values already at or below their index: they still contribute, and the best rotation may be `0`.
