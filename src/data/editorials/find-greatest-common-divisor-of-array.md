Given an integer array `nums`, return the greatest common divisor of **the smallest and the largest** number in it. This is deliberately not the gcd of all elements: for `[6, 10, 15]` the answer is `gcd(6, 15) = 3`, while the gcd of the whole array is 1. With values up to 1000 there are no overflow concerns; the interesting part is reading the statement precisely.

The naive traps are to fold the gcd over every element (a different problem, and wrong on the example above), to sort just to find the extremes (one pass is enough), or to test divisors from the maximum downward instead of using the Euclidean algorithm.

## Approach

Find `lo = min(nums)` and `hi = max(nums)` in a single pass, then run the Euclidean algorithm: `gcd(a, b) = gcd(b, a mod b)` until the second argument is 0, at which point the first is the answer.

```text
lo = min(nums)
hi = max(nums)
while hi != 0:
    lo, hi = hi, lo mod hi
return lo
```

The Euclidean invariant is `gcd(lo, hi) = gcd(hi, lo mod hi)`: any common divisor of `lo` and `hi` also divides `lo - q*hi`, and conversely any common divisor of `hi` and `lo mod hi` divides `lo = q*hi + (lo mod hi)`. So the pair's gcd is unchanged at every step. Each iteration strictly decreases the second argument (a remainder is smaller than the divisor), so the loop terminates, and `gcd(x, 0) = x` returns the preserved value. Passing the extremes in either order is fine - the gcd is symmetric - and the minimum scan is the only work beyond the logarithmically many modulo steps.

Enumerating divisors up to `max(nums)` would also pass here, but the Euclidean algorithm is shorter and stays fast if the bounds grow.

## Complexity

- **Time:** `O(n + log(max(nums)))` - one scan plus logarithmically many modulo steps.
- **Space:** `O(1)`.

## Edge cases

- All elements equal: `lo = hi`, and `gcd(x, x) = x`.
- `1` present: if it is the minimum, the answer is 1.
- Two elements: a direct gcd of the pair.
- Values are at most 1000, so the answer never exceeds 1000.
- The minimum and maximum may be the same element (single distinct value), which the loop handles naturally.
