Given `n`, list every pair `[x, y]` with `x <= y`, `x + y == n`, both prime, sorted by `x`. With `n` up to $10^6$, testing each candidate pair by trial division is $O(n\sqrt{n})$ - about a billion operations at the limit - and it repeatedly re-tests the same numbers. The reference pays for primality once with a sieve and then reads off pairs.

## Approach

Build a boolean sieve of size `n`, covering values `0..n-1`, initially all true. For `i` from `2` to `n-1`, if `primes[i]` is still true, mark every multiple `2i, 3i, ...` false. Then scan `x` from `2` to `n // 2`; with `y = n - x`, append `[x, y]` when both `primes[x]` and `primes[y]` are true. Restricting `x` to at most `n // 2` enforces `x <= y`, and the scan order makes the output sorted by `x`.

```text
primes = [true] * n
for i in 2..n-1:
    if primes[i]:
        for j in i+i..n-1 step i:
            primes[j] = false
ans = []
for x in 2..n/2:
    y = n - x
    if primes[x] and primes[y]:
        ans.append([x, y])
return ans
```

After the sieve, `primes[p]` is true exactly for primes `p` in `[2, n-1]`: a prime is never marked because only multiples of smaller numbers are marked, and a composite `c` is marked when `i` reaches its smallest prime factor. For `x` in `[2, n/2]`, `y = n - x` lies in `[n/2, n-2]`, so `y` is a valid index as well (for `n >= 4`; smaller `n` produce no `x` at all). Each unordered pair is visited exactly once, at its smaller element `x = min(x, y)`, so nothing is duplicated or missed, and increasing `x` yields increasing order.

## Complexity

- **Time:** $O(n \log \log n)$ for the sieve, plus $O(n)$ for the pair scan.
- **Space:** $O(n)$ for the sieve.

## Edge cases

- `n <= 3`: no `x` is ever scanned, so the answer is `[]`.
- `n = 4`: returns `[[2, 2]]` - `x` may equal `y`.
- `n = 5`: returns `[[2, 3]]`.
- Even `n`: `[n/2, n/2]` appears only when `n/2` is prime.
- Odd `n`: the only possible pair involves `2`, e.g. `n = 7` gives `[[2, 5]]`.
- Indices `0` and `1` stay true in the sieve but are never queried, since `x >= 2` and `y >= x`.
