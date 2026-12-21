Count the integers in `[l, r]` that are perfect `k`-th powers, meaning `y = x^k` for some integer `x`. The upper bound `r <= 10^9` tempts a scan of the whole range, but `k` can be 1, where every integer qualifies and the range has up to `10^9` elements. The reference inverts the problem: enumerate roots instead of values.

## Approach

Handle `k = 1` directly: every integer is a first power, so the answer is `r - l + 1`. Otherwise iterate `x = 0, 1, 2, ...` - the reference uses Python's infinite counter `count()` - compute `y = x^k`, stop as soon as `y > r`, and count `y` when `l <= y <= r`.

```text
if k == 1:
    return r - l + 1
ans = 0
for x in 0, 1, 2, ...:        # itertools.count()
    y = x ** k
    if y > r:
        break
    if l <= y <= r:
        ans += 1
return ans
```

Correctness: for `x >= 0`, `x^k` is strictly increasing, so the loop visits perfect powers in increasing order and the first `y > r` proves no later root can land in range. Only non-negative roots matter: `y >= l >= 0`, and for odd `k` a negative `x` would give a negative `y`. Since `k >= 2`, the loop bound `x^k <= r <= 10^9` caps `x` at `10^(9/k)`, at most about 31,623 iterations for `k = 2`. Every counted `y` is a perfect power inside the range, and every perfect power in the range has exactly one non-negative root, so the count is exact with no double counting.

## Complexity

- **Time:** `O(r^(1/k))` iterations, each doing one exponentiation - at most ~32k steps.
- **Space:** `O(1)`.

## Edge cases

- `l = 0`: `0 = 0^k` is counted via `x = 0`.
- `k = 1` short-circuits; without the special case the loop would run `10^9` times.
- `k = 30`: only `x = 0` and `x = 1` can fit under `10^9`, so the loop is tiny.
- `l == r`: at most one answer, decided by whether that value is a perfect power.
- Integer arithmetic throughout; no floating-point `pow` precision issues.