`n` is given as a decimal string up to $10^{18}$. A base `k >= 2` is good when every digit of `n` written in base `k` is `1`, which means `n = 1 + k + ... + k^{d-1}` for some digit count `d >= 2`. The task is the smallest good base. Trying every base from 2 upward is hopeless at this size, and evaluating powers in a fixed-width integer overflows long before $10^{18}$.

## The key observation

Write $f_d(k) = 1 + k + ... + k^{d-1}$. For a fixed `d`, `f_d` is strictly increasing in `k >= 2`, so a base that represents `n` with exactly `d` ones can be found by binary search. Representations with more ones use smaller bases: if `d1 > d2` and `f_d1(k1) = f_d2(k2) = n`, then `f_d1(k2) > f_d2(k2) = n`, so `k1 < k2`. Also $2^d - 1 \le n$, so `d <= 63` when $n \le 10^{18}$. Scanning `d` downward and returning the first exact match therefore returns the smallest base.

## Approach

- For `d` from 63 down to 2, binary search `k` in `[2, n-1]` for the smallest value with `f_d(k) >= n`.
- If `f_d(k) == n`, return `k`.
- If no `d` matches, return `n-1`; with `d = 2` the digits are `11`, so this always works (the loop normally finds it first).
- Evaluate `f_d` by repeated multiply-and-add. Fixed-width implementations must saturate at the integer maximum instead of overflowing, so the comparisons stay valid.

```text
f(k, d):
    sum = 0
    power = 1
    repeat d times:
        sum += power
        power *= k          # saturate at the maximum on overflow
    return sum

num = parse(n)
for d = 63 down to 2:
    lo, hi = 2, num - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if f(mid, d) >= num: hi = mid
        else: lo = mid + 1
    if f(lo, d) == num: return str(lo)
return str(num - 1)
```

Monotonicity makes the binary search return the least `k` with `f_d(k) >= n`, so an equality is exactly a good base with `d` ones, and strict monotonicity makes it the only one for that `d`. Every good base appears for its own `d`, and the loop visits `d` from largest to smallest. By the ordering property, any representation with a larger `d` has a smaller base, so the first exact match is the global minimum. The fallback `n-1` is the two-digit representation `11`.

## Complexity

- **Time:** `O(log^3 n)` - at most 62 values of `d`, each binary search does `O(log n)` evaluations, and each evaluation does `O(d) = O(log n)` arithmetic.
- **Space:** `O(1)` - a few integers, apart from big-integer storage where used.

## Edge cases

- `n = "3"`: base 2 gives `11`.
- `n = "13"`: returns `"3"` because `13 = 111` in base 3.
- `n = "4681"`: returns `"8"` because `4681 = 11111` in base 8.
- $n = 10^{18}$: returns `"999999999999999999"` (`11` in that base).
- A perfect power such as `31` returns `2` (`11111`).
- Fixed-width languages need saturating arithmetic; `n` itself fits a signed 64-bit integer.
