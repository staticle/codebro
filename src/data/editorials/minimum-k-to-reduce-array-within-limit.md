You must find the minimum positive integer `k` such that the minimum number of "-k" operations needed to make every element of `nums` non-positive is at most $k^2$. For a fixed `k` that operation count is $\sum_i \lceil x_i / k \rceil$. With `n` and the values up to 10^5, testing `k = 1, 2, 3, ...` linearly costs up to 10^10 operations, and there is no clean closed form for the answer. The reference binary searches.

## The key observation

The operation count $f(k) = \sum_i \lceil x_i / k \rceil$ is non-increasing in `k`, while $k^2$ is strictly increasing. So the predicate $f(k) \le k^2$ is monotone: once true for some `k`, it stays true for every larger `k`. That is exactly the structure binary search needs.

## Approach

1. `check(k)`: sum $\lceil x / k \rceil$ via `(x + k - 1) / k` and compare the total to $k^2$.
2. Binary search the smallest `k` in `[1, 10^5]` for which `check` holds.
3. Return it.

The upper bound 10^5 is safe: at `k = 10^5` every term $\lceil x / k \rceil \le 1$ (values are at most 10^5), so the total is at most $n \le 10^5 \le (10^5)^2$.

```text
check(k): t = 0; for x in nums: t += ceil_div(x, k); return t <= k*k
lo, hi = 1, 100000
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo
```

Monotonicity makes "the first true `k`" well defined, and the loop maintains the invariant that `check(hi)` holds while `check(lo - 1)` fails, converging to the boundary. The sum `t` reaches up to $n \cdot \max(x) = 10^{10}$, so the references accumulate it in 64-bit integers; a 32-bit accumulator would overflow. Ceil division as `(x + k - 1) / k` with integer division is exact for positive `x` and `k`, which the constraints guarantee.

## Complexity

- **Time:** $O(n \log 10^5)$ - about 17 checks of $O(n)$ each.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- Single element: `[1]` needs one operation at any `k >= 1`, so the answer is 1 ($1 \le 1^2$).
- All elements equal to 1: the count is `n` for every `k`, so the answer is $\lceil \sqrt{n} \rceil$.
- The boundary $k^2$ exactly equal to the count: the predicate is `<=`, so equality passes.
- Large sums: the operation total must be computed in 64-bit.