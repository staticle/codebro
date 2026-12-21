We cut a chocolate bar of consecutive chunks into `k + 1` pieces with `k` cuts, keep the least sweet piece and give the rest away, and want that minimum as large as possible. Enumerating cut positions or a DP over cuts costs `O(k * n^2)`, too slow for `n = 10^4`. The decisive constraint is that sweetness values are positive, so a piece's sum only grows as it extends: "can every piece reach `x`?" is monotone in `x`, which makes the answer binary-searchable.

## Approach

- Define `check(x)`: scan left to right accumulating a sum, and whenever it reaches `x`, cut there, reset the sum and count one piece. Return whether the count exceeds `k` (i.e. at least `k + 1` qualifying pieces).
- Greedy cutting is optimal for maximizing the number of pieces of sum at least `x`: cutting as early as possible leaves a suffix at least as large as any later cut would, so by induction its `t`-th cut is never after the `t`-th cut of any valid partition.
- If greedy finds `k + 1` pieces, take the first `k + 1` and merge any leftover chunks into the last one - its sum only increases, so every piece is still at least `x`. So `check(x)` exactly means the minimum piece can be at least `x`.
- Binary search the largest feasible `x` on `[0, sum(sweetness)]`, using the upper middle `(l + r + 1) // 2` so the search makes progress while keeping the feasible side.

```text
check(x):
    s = 0; pieces = 0
    for v in sweetness:
        s += v
        if s >= x:
            s = 0
            pieces += 1
    return pieces > k

l = 0; r = sum(sweetness)
while l < r:
    mid = (l + r + 1) // 2
    if check(mid):
        l = mid
    else:
        r = mid - 1
return l
```

`check` is exact by the greedy exchange argument above, and it is monotone: if every piece can be at least `x`, the same cuts work for any smaller `x`. The feasible values therefore form a prefix `[0, answer]`. Upper-middle binary search keeps the last feasible value when narrowing and terminates with `l == r`, where `check(l)` holds and `check(l + 1)` does not - so `l` is the maximum achievable minimum sweetness.

## Complexity

- **Time:** `O(n log S)` where `S = sum(sweetness) <= 10^9` - at most ~30 passes over the array.
- **Space:** `O(1)`.

## Edge cases

- `k = 0`: no cuts, the whole bar is yours, answer `sum(sweetness)`.
- `k = n - 1`: every chunk is its own piece, answer `min(sweetness)`.
- All chunks equal: the minimum is bounded by the average `sum / (k + 1)` and by the arrangement.
- One huge chunk: it can dominate the minimum, and the binary search still finds the best split around it.
- `x = 0` is trivially feasible, so the lower bound is safe.
- `k < n` is guaranteed, so `k + 1` non-empty pieces always exist.
