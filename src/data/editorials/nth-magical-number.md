A magical number is a positive integer divisible by `a` or by `b`, and we need the `n`-th one modulo `10^9 + 7`. With `n` up to `10^9`, the answer is as large as about `4 * 10^13`, so generating multiples or walking the integers is hopeless. The second trap is the modulus: it is not monotone, so it must be applied to the final answer only, never during the search.

## The key observation

For a bound `x`, the count of magical numbers in `[1, x]` is `C(x) = floor(x/a) + floor(x/b) - floor(x/lcm(a,b))` by inclusion-exclusion: multiples of `a` plus multiples of `b`, minus those counted twice. `C` is nondecreasing, so the n-th magical number is the smallest `x` with `C(x) >= n`, which binary search can find.

## Approach

- Compute `c = lcm(a, b)` as `a / gcd(a, b) * b` (divide first to avoid overflow).
- Search `x` in `[0, (a + b) * n]`; the bound is safe because `C(x) >= floor(x/a) >= n` once `x >= a * n`.
- While `l < r`: `mid = l + (r - l) / 2`; if `C(mid) >= n` set `r = mid`, else `l = mid + 1`.
- Return `l % 1000000007`.

```text
c = a / gcd(a, b) * b
l = 0
r = (a + b) * n
while l < r:
    mid = l + (r - l) / 2
    count = mid / a + mid / b - mid / c
    if count >= n:
        r = mid
    else:
        l = mid + 1
return l % 1000000007
```

`C(x)` counts magical numbers exactly: each multiple of `a` or `b` is counted once and multiples of both are removed once, since they are precisely the multiples of the lcm. `C` never decreases and grows by exactly one at each magical number, so the smallest `x` with `C(x) >= n` is magical with exactly `n - 1` magical numbers below it - the n-th. The binary search returns that smallest `x`, and the upper bound contains it.

## Complexity

- **Time:** `O(log(n(a + b)))` - about 50 iterations at the limits.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: the answer is `min(a, b)`.
- `a == b`: `c = a` and `C(x) = x/a`, so the answer is `n * a`.
- `a` divides `b`: `c = b`, and overlaps are removed correctly.
- Large `n`: `x` and `C(x)` reach about `8 * 10^13`; use 64-bit integers and reduce only at the end.
- `a` and `b` coprime: `c = a * b` and the double-count term is sparse.
