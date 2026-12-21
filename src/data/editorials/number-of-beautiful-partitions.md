Split `s` (up to 1000 digits from `'1'` to `'9'`) into exactly `k` contiguous parts, each at least `minLength` long, each starting with a prime digit (`2`, `3`, `5`, `7`) and ending with a non-prime digit. Count the splits modulo `10^9 + 7`. Enumerating cut positions is exponential, and a plain DP that tries every previous cut is `O(n^2 k)` - too slow when `n` and `k` both reach 1000. The reference keeps the DP but answers the inner sum with prefix sums, giving `O(n k)`.

## The key observation

A cut after position `i` is usable only if `s[i-1]` is non-prime (the part ends there) and `s[i]` is prime (the next part starts there); the final cut at `n` needs only the first condition. The first digit must be prime and the last must be non-prime, otherwise no partition exists. If `f[i][j]` counts ways to split the first `i` characters into `j` parts with the last part ending exactly at `i`, then the previous part could end anywhere up to `i - minLength`, so the transition is a prefix sum over `f[.][j-1]`.

## Approach

- Return `0` early if `s[0]` is not prime or `s[-1]` is prime.
- `f[i][j]`: ways with the `j`-th part ending at `i`.
- `g[i][j] = g[i-1][j] + f[i][j]`, a running prefix sum, seeded with `f[0][0] = g[0][0] = 1`.
- For `i = 1..n`: if `i >= minLength`, `s[i-1]` is non-prime, and (`i == n` or `s[i]` is prime), set `f[i][j] = g[i-minLength][j-1]` for every `j = 1..k`.
- Then update `g[i][j]` for all `j`, and return `f[n][k]`.

```text
if s[0] not prime or s[n-1] prime: return 0
f[0][0] = g[0][0] = 1
for i in 1..n:
    if i >= minLength and s[i-1] not prime and (i == n or s[i] prime):
        for j in 1..k:
            f[i][j] = g[i-minLength][j-1]
    for j in 0..k:
        g[i][j] = (g[i-1][j] + f[i][j]) mod
return f[n][k]
```

`f[i][j]` counts exactly the partitions of `s[0..i-1]` into `j` valid parts whose last part ends at `i`. The boundary test guarantees that last part ends with a non-prime and that the next part would start with a prime - the previous cut could only be at a prime digit, or at `0` where `s[0]` is prime. The previous cut may be any `p <= i - minLength` with `f[p][j-1]` ways, and `g[i-minLength][j-1]` is precisely that sum. Induction over `i` gives correct `f`, and `f[n][k]` is the whole string split into `k` parts.

## Complexity

- **Time:** `O(n k)` - each cell is filled in constant time.
- **Space:** `O(n k)` for the two tables.

## Edge cases

- `s[0]` non-prime or `s[-1]` prime: `0`.
- `k * minLength > n`: no split fits and the DP yields `0`.
- `k = 1`: the whole string must be one beautiful part.
- `minLength = 1`: single-digit parts are impossible, since a digit cannot be both prime at the start and non-prime at the end.
- Consecutive prime digits force a longer part; the boundary condition enforces it.
- Counts are taken modulo `10^9 + 7` on every addition.
