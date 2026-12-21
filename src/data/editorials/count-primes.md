Count primes strictly below `n`. Testing each number by trial division is `O(n sqrt n)` and far too slow at the upper bound of `5 * 10^6`. The inversion that makes it fast: instead of asking each number whether it is prime, let each prime announce its multiples. If `i` is prime, then `2i, 3i, 4i, ...` are all composite, and marking them once is cheap because the total work is the harmonic-like sum over primes.

## Approach

Allocate a boolean array of length `n`, initially all true, and scan `i` from 2 to `n-1`. If `prime[i]` is still true, no smaller number divided it, so it is prime: count it and mark every multiple `2i, 3i, ...` below `n` as composite. The reference marks from `i + i`; starting at `i * i` is a common refinement, valid because smaller multiples have a smaller prime factor and were already marked, but it changes nothing asymptotically. The outer scan can stop marking after `sqrt(n)`, though counting still requires visiting every index.

```text
prime = [true] * n
ans = 0
for i in 2..n-1:
    if prime[i]:
        ans += 1
        for j in i + i; j < n; j += i:
            prime[j] = false
return ans
```

Why it is exact: `prime[k]` is set false exactly when some prime factor is processed. A composite `k` has a smallest prime factor `p <= sqrt(k) < k < n`, so `p` is reached in the scan and marks `k`. A prime has no proper factor, so nothing ever marks it, and it is counted when the scan reaches it. Hence each prime below `n` is counted exactly once and no composite is counted.

## Complexity

- **Time:** `O(n log log n)` - marking costs `n/p` for each prime `p`, and `sum 1/p` over primes is `O(log log n)`.
- **Space:** `O(n)` - one boolean per value below `n` (about 5 MB at the maximum).

## Edge cases

- `n <= 2`: no primes below `n`; returns `0`, since the scan over `i` has no iterations.
- `n = 3`: only `2` is prime; returns `1`.
- `n = 10`: returns `4` (`2, 3, 5, 7`).
- Large `n`: time is dominated by the marking loops, but it stays well inside the limit for `5 * 10^6`.
