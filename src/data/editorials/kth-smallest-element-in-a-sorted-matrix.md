Given an `n x n` matrix whose rows and columns are each sorted non-decreasing, return the `k`-th smallest entry in sorted order (not the `k`-th distinct value). Flattening and sorting is `O(n^2 log n)` time and `O(n^2)` memory, and the problem explicitly demands better than `O(n^2)` memory; a heap merge of the rows is `O(k log n)` with `O(n)` memory - better, but not constant. The reference solution instead binary-searches the *value range* and counts entries with a staircase walk: `O(1)` extra space and no dependence on `k`.

## The key observation

For a candidate value `mid`, the count of entries `<= mid` is monotone in `mid`. The `k`-th smallest value `v` is characterized by `count(mid) < k` for `mid < v` and `count(mid) >= k` for `mid >= v`. So the answer is the smallest value whose count reaches `k`, and it must be an actual matrix entry - the count can only change when `mid` crosses one.

## Approach

Count with a staircase from the bottom-left corner. Let `i = n-1`, `j = 0`. If `matrix[i][j] <= mid`, then the whole column segment `matrix[0..i][j]` is `<= mid` (columns are sorted), so add `i + 1` and move right (`j++`). Otherwise move up (`i--`). Every step discards a row or a column, so the walk is `O(n)`.

Then binary search:

- `lo = matrix[0][0]`, `hi = matrix[n-1][n-1]`.
- While `lo < hi`: `mid = (lo + hi) >> 1`; if `count(mid) >= k`, `hi = mid`, else `lo = mid + 1`.
- Return `lo`.

```text
count(mid):
    c = 0; i = n-1; j = 0
    while i >= 0 and j < n:
        if matrix[i][j] <= mid:
            c += i + 1; j += 1
        else:
            i -= 1
    return c

lo = matrix[0][0]; hi = matrix[n-1][n-1]
while lo < hi:
    mid = (lo + hi) >> 1
    if count(mid) >= k: hi = mid
    else: lo = mid + 1
return lo
```

The staircase counts exactly the entries `<= mid`: when it moves right past column `j`, it has proven all of that column's rows `0..i` qualify, and they are all in the unvisited region; when it moves up, `matrix[i][j]` does not qualify. No entry is counted twice. The binary search maintains the invariant that the answer lies in `[lo, hi]`: a mid with enough entries can be lowered to, one with too few raised past. It ends at the smallest value with count `>= k`, which is the `k`-th smallest.

## Complexity

- **Time:** `O(n log(hi - lo))` - `O(n)` counting per binary-search step, at most about 31 steps for the stated value range.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: `lo == hi`, returns the only entry.
- `k = 1` and `k = n^2`: the extremes of the range are handled by the same search.
- Negative values: the midpoint works when `>>` rounds down (arithmetic shift), as in the references; the value range fits in a signed int.
- Duplicates: counting includes them, matching "k-th in sorted order, not distinct".
- All entries equal: `lo == hi` immediately.
