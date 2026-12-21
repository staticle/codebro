Given `n` and `t`, find the smallest integer `x >= n` whose digit product is divisible by `t`. Both bounds are tiny (`n <= 100`, `t <= 10`), so the honest linear scan is the intended solution; the trap is to over-engineer digit construction or to forget that a `0` digit makes the product zero, which is divisible by everything.

## Approach

Scan upward from `n`. For each candidate compute the product of its digits (initialise `p = 1`, then `p *= x % 10; x /= 10`), and return the first candidate with `p % t == 0`. No precomputation, heap or digit DP is needed at this size.

```text
for x = n, n+1, n+2, ...:
    p = 1
    y = x
    while y > 0:
        p *= y % 10
        y //= 10
    if p % t == 0:
        return x
```

The scan visits candidates in strictly increasing order, so the first satisfying one is the smallest `x >= n`. The digit product is computed exactly by peeling digits, and `p % t == 0` is precisely divisibility. Termination is immediate: within at most ten steps the candidate is a multiple of 10, whose product is 0, and `0 % t == 0` for every positive `t`.

## Complexity

- **Time:** `O(d)` per candidate with `d <= 3` digits, and at most 10 candidates are examined - effectively constant.
- **Space:** `O(1)`.

## Edge cases

- `t = 1`: every product qualifies, so it returns `n`.
- `n` already contains a zero digit: its product is 0, so it returns `n`.
- Single-digit `n`: e.g. `n = 7, t = 4` returns 8, since `8 % 4 == 0`.
- Crossing a power of ten: the candidate with the zero digit always qualifies.
- Product zero: divisibility must treat `0 % t` as 0, which every language does.
