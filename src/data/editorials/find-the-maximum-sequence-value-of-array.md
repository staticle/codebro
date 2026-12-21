Pick a subsequence of `2k` elements: its value is the XOR of the OR of the first k and the OR of the last k. With `n <= 400` and values below 128, the trap is enumerating subsequences - there are astronomically many - or greedily maximizing one OR first, since XOR is not monotone in its operands.

## The key observation

An OR of any selection is one of only 128 masks, because every value is below 128. And every 2k-subsequence has a boundary: its first k elements lie left of some cut `i` and its last k at or right of that cut. So it suffices to know, for every cut, which OR masks are achievable with k elements on each side.

## Approach

- `f[i][j][x]`: true when some j-element subsequence of `nums[0..i-1]` has OR x. Start with `f[0][0][0]`; for each i either skip `nums[i]` or take it, moving to `(j+1, x | nums[i])`.
- `g[i][j][y]`: the same for the suffix `nums[i..n-1]`, built from the right end.
- For each cut `i` from k to n-k, combine every x with `f[i][k][x]` and every y with `g[i][k][y]`, maximizing `x ^ y`.

```text
f[0][0][0] = true
for i in 0..n-1:
    for j in 0..k, for x in 0..127 where f[i][j][x]:
        f[i+1][j][x] = true
        f[i+1][j+1][x | nums[i]] = true

g[n][0][0] = true
for i in n-1 down to 0:
    for j in 0..k, for y in 0..127 where g[i+1][j][y]:
        g[i][j][y] = true
        g[i][j+1][y | nums[i]] = true

ans = 0
for i in k..n-k:
    for x where f[i][k][x], for y where g[i][k][y]:
        ans = max(ans, x ^ y)
return ans
```

By induction, `f[i][j][x]` holds iff some j-element subsequence of the prefix has OR x: each such subsequence either avoids `nums[i-1]` or ends with it, and the two transitions are exactly those cases; `g` is symmetric on suffixes. Every 2k-subsequence splits at the index after its k-th element, giving a cut where both halves are represented, and conversely any pair of k-element selections from the two sides concatenates into a valid subsequence because all prefix indices precede all suffix indices. The double loop therefore evaluates every possible value and returns the maximum.

## Complexity

- **Time:** `O(n * k * 128 + n * 128^2)` - building both tables, then combining masks per cut.
- **Space:** `O(n * k * 128)` for the two tables.

## Edge cases

- `k = 1`: the answer is the best ordered pair `nums[i] ^ nums[j]` with `i < j`.
- `k = n/2`: only one cut, `i = k`.
- Equal values collapse into the same masks; the DP handles duplicates correctly.
- XOR can be 0; initializing the answer to 0 is safe because every mask is non-negative.
- Values below 128 keep the mask space fixed at 128; that bound comes from the constraints, not from the array length.
