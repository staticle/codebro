Let `f(x)` be the number of trailing zeroes of `x!`. Since factors of 2 are plentiful, zeroes come from factors of 5, giving the classic formula $f(x) = \sum_{i \ge 1} \lfloor x/5^i \rfloor$. Given `k` (up to $10^9$), count the non-negative integers `x` with `f(x) = k`.

The naive idea is to walk `x` upward until `f(x)` exceeds `k`. But `f(x) = k` forces `x` to be around `5k`, and `k` can be $10^9$ - a billion iterations. The function is monotone, so searching the value range is the way in.

## The key observation

`f` is non-decreasing: increasing `x` never removes factors of 5. Also `f(5m) = m + f(m)` and `f` is constant on each block `5m, 5m+1, ..., 5m+4`. So each achievable value is hit by a whole block of exactly 5 inputs, and a value is either hit 5 times or not at all. That immediately bounds the answer to `0` or `5`, and it suggests counting via the inverse's endpoints.

Define `g(k)` as the smallest `x` with `f(x) >= k` - a lower bound on the inverse. Then the `x` with `f(x) = k` are precisely those in `[g(k), g(k+1))`, so the answer is `g(k+1) - g(k)`.

## Approach

Binary search for `g(k)`: the range `[0, 5k]` is guaranteed to contain an answer because `f(5k) = k + f(k) >= k`. Evaluate `f(mid)` iteratively by repeatedly dividing by 5 and accumulating the quotients. If `f(mid) >= k`, move the right end to `mid`; otherwise move the left end to `mid + 1`. The references call this helper twice, once for `k` and once for `k + 1`.

```text
f(x):
    res = 0
    while x > 0:
        x = x / 5
        res += x
    return res

g(k):
    lo = 0, hi = 5 * k
    while lo < hi:
        mid = (lo + hi) / 2
        if f(mid) >= k: hi = mid
        else: lo = mid + 1
    return lo

return g(k + 1) - g(k)
```

The binary search maintains that `g(k)` lies in `[lo, hi]`: if `f(mid) >= k` then the first such value is at most `mid`, otherwise it is strictly after `mid`. Since `f` is monotone, the set `{x : f(x) >= k}` is an upper ray, and `g(k)` is its first element. Subtracting the first elements of two nested rays gives exactly the number of integers in the difference, `{x : f(x) = k}`.

## Complexity

- **Time:** $O(\log^2 k)$ - each `f` evaluation is $O(\log_5 x) \subseteq O(\log k)$, and the binary search over `[0, 5k]` takes $O(\log k)$ evaluations.
- **Space:** $O(1)$ for the iterative `f` in `cpp` and `go`; the recursive `python3`/`ruby` version uses $O(\log k)$ stack frames.

## Edge cases

- `k = 0`: `g(0) = 0` and `g(1) = 5`, so the answer is 5 - exactly `0!, 1!, 2!, 3!, 4!`.
- `k = 5`: no `x` has five trailing zeroes, so `g(5) = g(6)` and the answer is 0.
- `k` near $10^9$: `5 * k` exceeds 32-bit range, so the upper bound must be computed in 64-bit arithmetic (the `cpp` reference uses `long long`).
- Values skipped by a jump at a multiple of 25 or 125: they fall between consecutive blocks, so `g(k+1) = g(k)` and the count is 0.
- `x = 0`: `f(0) = 0` by convention, matching `0! = 1`.
