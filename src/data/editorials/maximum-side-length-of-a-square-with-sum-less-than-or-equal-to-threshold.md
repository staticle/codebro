You are given an `m x n` matrix `mat` of non-negative integers and a `threshold`, and must find the largest side length `k` such that some `k x k` square has sum at most `threshold`, returning `0` if even a single cell exceeds it. The constraint that matters is the product `m * n` up to 90,000 combined with the need to test many candidate squares: the naive approach enumerates every square and sums it cell by cell, which is `O(m * n * min(m, n)^2)` and far too slow. A second naive trap is testing side lengths one by one from the top; each feasibility check is expensive, and there are up to `min(m, n) <= 300` of them.

## The key observation

Two facts make the problem easy. First, a 2D prefix sum answers "sum of this square" in constant time. Second, because every entry is non-negative, feasibility is monotone: if a square of side `k` fits under the threshold, then every smaller square contained in it also fits. So the predicate `check(k)` is true for all `k <= answer` and false above it, and binary search finds the boundary.

## Approach

- Build `s` of size `(m + 1) x (n + 1)` where `s[i][j]` is the sum of `mat[0..i-1][0..j-1]`, using `s[i][j] = s[i-1][j] + s[i][j-1] - s[i-1][j-1] + mat[i-1][j-1]`.
- `check(k)` slides a `k x k` window over every valid top-left corner `(i, j)` and computes its sum as `s[i+k][j+k] - s[i][j+k] - s[i+k][j] + s[i][j]`; it returns true on the first value `<= threshold`.
- Binary search on `k` in `[0, min(m, n)]` using the upper midpoint `mid = (lo + hi + 1) >> 1`: if `check(mid)` succeeds set `lo = mid`, otherwise `hi = mid - 1`.
- Return `lo`.

```text
build prefix sums s
lo, hi = 0, min(m, n)
while lo < hi:
    mid = (lo + hi + 1) >> 1
    if exists (i, j) with squareSum(i, j, mid) <= threshold:
        lo = mid
    else:
        hi = mid - 1
return lo
```

The prefix identity is correct because the four regions overlap in exactly the way inclusion-exclusion needs: adding the top and left strips double-counts the top-left block, which is subtracted back. The binary search keeps `lo` feasible and `hi` as the largest unproven candidate; when they meet, monotonicity guarantees nothing larger can be feasible. `check(0)` is trivially true since an empty square has sum zero and the threshold is non-negative, so the lower bound is always valid.

## Complexity

- **Time:** `O(m * n)` to build the prefix table plus `O(m * n * log(min(m, n)))` for the binary search, since each check scans every window. With `m, n <= 300` this is comfortably fast.
- **Space:** `O(m * n)` for the prefix table; the matrix itself is not modified.

## Edge cases

- `threshold` smaller than every cell returns `0`.
- A single row or column still works: `hi` is `1` and the window degenerates.
- All-zero matrix with `threshold = 0` returns `min(m, n)`.
- Non-square matrices use `min(m, n)` as the upper bound.
- Maximum square sum is `300 * 300 * 10^4 = 9 * 10^8`, which fits in a 32-bit signed integer; the threshold comparison is safe.
