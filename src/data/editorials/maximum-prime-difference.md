We need the largest index distance between two prime entries of `nums`, where the two entries may be the same element (then the distance is `0`). With `n` up to `3 * 10^5`, the naive trap is comparing every pair of primes, which is `O(n^2)`, or worse, re-testing primality inside that loop. The key is that the maximum distance always uses the leftmost and rightmost primes.

## The key observation

For any two prime indices `p < q`, `q - p <= R - L`, where `L` is the first prime index and `R` the last. Since `(L, R)` is itself a pair of primes, the maximum is exactly `R - L`. So one left-to-right scan finds `L`, and one right-to-left scan finds `R`.

## Approach

- `is_prime(x)`: `false` for `x < 2`; otherwise try divisors from `2` up to `sqrt(x)`.
- Scan from the left for the first prime index `i`.
- Scan from the right for the last prime index `j`.
- Return `j - i`; both scans find the same index when there is a single prime, giving `0`.

```text
is_prime(x):
    if x < 2: return false
    for d in 2 .. floor(sqrt(x)):
        if x % d == 0: return false
    return true

for i from 0 to n-1:
    if is_prime(nums[i]):
        for j from n-1 down to i:
            if is_prime(nums[j]):
                return j - i
```

The outer loop stops at the first prime, so `i = L`; the inner loop stops at the first prime seen from the right, so `j = R`. The returned value is `R - L`, which we argued is the maximum possible. If there is exactly one prime, both loops stop on it and return `0`.

## Complexity

- **Time:** `O(n * sqrt(V))` where `V <= 100`, so at most 10 trial divisions per element - effectively `O(n)`.
- **Space:** `O(1)`.

## Edge cases

- Exactly one prime, e.g. `[4,8,2,8]`: answer `0`.
- Primes only at the ends, e.g. `[2,4,6,3]`: answer `3 = n - 1`.
- `1` is not prime and neither is `0`; `2` is prime.
- All elements prime: answer `n - 1`.
- Since `nums[i] <= 100`, trial division is tiny; the same code works for larger values, just more slowly.
