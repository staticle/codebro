Given `n` and `target`, find the smallest `x >= 0` such that the digit sum of `n + x` is at most `target`. Incrementing `x` one by one is the obvious approach and it is far too slow: `x` can be enormous (for `n = 467`, `target = 6`, it is `33`; for values near a power of ten it can be billions). The reference jumps directly to the next interesting candidate.

## The key observation

Once `m = n + x` exceeds `target`, the cheapest way to lower its digit sum is to round it up at a digit boundary: increment the digit just left of a run of zeros (or the units digit) and zero everything below. Concretely, if `m` has `t` trailing zeros, let $p = 10^{t+1}$ and jump to the smallest multiple of $p$ above `m`. Every number strictly between `m` and that multiple shares `m`'s prefix and has a larger nonzero suffix, so none of them has a smaller digit sum - nothing is skipped.

## Approach

Repeat: compute the digit sum of `n + x`; while it is too big, strip trailing zeros from `m = n + x` (counting the power `p`), then set `x` so that `n + x` becomes `(m // 10 + 1) * p`.

```text
while digit_sum(n + x) > target:
    m = n + x
    p = 10
    while m mod 10 == 0:
        m = m // 10
        p = p * 10
    x = (m // 10 + 1) * p - n
return x
```

Write $m = P \cdot p + d \cdot 10^t$ with $1 \le d \le 9$ and $p = 10^{t+1}$. Any number $m''$ with $m < m'' < (P+1)p$ is $P \cdot p + r$ with $r > d \cdot 10^t$, and its digit sum is $\text{ds}(P) + \text{ds}(r) > \text{ds}(P) + d = \text{ds}(m) > target$ - so no skipped number is beautiful. Hence the invariant "no value below $n+x$ works" holds after every jump. The loop terminates because each jump rounds to a multiple of a strictly larger power of ten, eventually reaching a power of ten whose digit sum is $1 \le target$.

## Complexity

- **Time:** $O(\log^2 n)$ - at most $O(\log n)$ jumps, each costing $O(\log n)$ digit work.
- **Space:** $O(1)$.

## Edge cases

- Already beautiful: the loop never runs, returns `0`.
- `n` ending in many zeros: the inner strip loop consumes all of them at once.
- `target` large (up to 150): possibly `0`.
- Values near $10^{12}$: use 64-bit arithmetic for the intermediate `(m // 10 + 1) * p`.
