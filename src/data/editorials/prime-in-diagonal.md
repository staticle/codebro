Given a square matrix `nums`, return the largest prime that lies on either diagonal, or `0` if neither diagonal contains a prime. The matrix side is at most `300` and every value is at most `4 * 10^6`. The naive trap is to scan all `n^2` cells, or to treat `1` as prime because it has no small factor - `1` is excluded by the definition, as are all numbers below `2`.

## Approach

- Walk `i` from `0` to `n - 1`.
- Test `nums[i][i]` (main diagonal) and `nums[i][n - i - 1]` (anti-diagonal) for primality.
- Keep the maximum prime seen, starting from `0`.
- Primality is trial division: reject `x < 2`, then test divisors `d` while `d <= x / d` and reject on any exact division.

```text
is_prime(x):
    if x < 2: return false
    d = 2
    while d <= x / d:
        if x % d == 0: return false
        d += 1
    return true

ans = 0
n = len(nums)
for i in 0..n-1:
    if is_prime(nums[i][i]):
        ans = max(ans, nums[i][i])
    if is_prime(nums[i][n - i - 1]):
        ans = max(ans, nums[i][n - i - 1])
return ans
```

Each row contributes exactly the two diagonal cells, so the loop inspects every diagonal entry and nothing else - the center cell of an odd-sized matrix appears twice, which is harmless for a maximum. `is_prime` is exact: if no divisor up to the square root divides `x`, then any factorisation `x = a * b` would need one factor at most the square root, so no factorisation exists and `x` is prime. Using `d <= x / d` instead of `d * d <= x` avoids overflow in fixed-width languages. Taking the maximum over all prime diagonal cells returns the largest, and the initial `0` covers the case where none exists.

## Complexity

- **Time:** `O(n * sqrt(V))` - at most `2n` primality tests, each up to about `2000` divisions for `V = 4 * 10^6`.
- **Space:** `O(1)` - one accumulator.

## Edge cases

- No prime on either diagonal: returns `0`.
- `1` on a diagonal: not prime, ignored.
- `2` and `3`: the smallest primes, accepted.
- `n = 1`: the single cell is tested twice, still correct.
- Odd `n`: the center cell belongs to both diagonals and is counted twice, which does not change the maximum.
- A prime near `4 * 10^6`: the trial division bound is the square root, so it is still fast.
