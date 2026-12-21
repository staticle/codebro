A 3D array of shape `n x n x n` has `A[i][j][k] = i * (j OR k)`. Given a budget `s` (up to `10^15`), return the largest `n` whose total sum stays within `s`. Building the array or triple-looping for every candidate `n` is the trap: `n` can exceed a thousand, so one check is already billions of cells - the sum has to be computed in closed form.

## The key observation

Each element factors into a term depending on `i` and a term depending on `j, k`, so the total separates:

`sum = (sum of i) * (sum over j,k of (j OR k)) = n(n-1)/2 * g(n-1)`

with `g(m) = sum_{j=0..m} sum_{k=0..m} (j OR k)`.

## Approach

Precompute `g` incrementally. Extending from `i-1` to `i` adds row and column `i`: the pair `(i, i)` contributes `i` once, and every `j < i` contributes `(i OR j)` twice, for `(i, j)` and `(j, i)`:

`f[i] = f[i-1] + i + 2 * sum over j < i of (i OR j)`, with `f[i] = g(i)`.

The total increases with `n`, so binary search the largest `n` with `f[n-1] * (n-1) * n / 2 <= s`. The reference precomputes `f` up to `1330`, a bound that comfortably covers `s <= 10^15` since the total grows like `n^5`.

```text
MX = 1330
f[0] = 0
for i in 1..MX-1:
    f[i] = f[i-1] + i
    for j in 0..i-1:
        f[i] += 2 * (i | j)

lo, hi = 1, MX
while lo < hi:
    mid = (lo + hi + 1) // 2
    if f[mid-1] * (mid-1) * mid // 2 <= s:
        lo = mid
    else:
        hi = mid - 1
return lo
```

The invariant is that `f[i]` equals `g(i)` for every precomputed `i`, by the row/column decomposition above. Hence the predicate `f[n-1] * n(n-1)/2 <= s` is exactly "n fits", and it is monotone - the sum only grows with `n` - so the binary search returns the maximum fitting `n`. `n = 1` always fits because the `i = 0` slice is all zeros.

## Complexity

- **Time:** `O(MX^2)` preprocessing done once, then `O(log MX)` per call.
- **Space:** `O(MX)` for the table.

## Edge cases

- `s = 0`: `n = 1`, since the sum for `n = 1` is 0.
- `s` tiny but positive: still `n = 1`.
- `s = 10^15`: the answer is well below `MX`, so the fixed bound is safe.
- Overflow: the check multiplies values near `10^15`, so use 64-bit arithmetic in C++ and Java.
- `i = 0` contributes nothing, so slice 0 of `A` is always zeros.
