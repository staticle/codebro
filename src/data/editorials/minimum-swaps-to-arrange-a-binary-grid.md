A grid is valid when every cell strictly above the main diagonal is zero, and the only legal move is swapping two adjacent rows. Row contents never change, so the whole problem is about which row goes where. The constraint that matters is `n <= 200`: an `O(n^2)` scan is fine, but searching over row permutations (or simulating arbitrary swap sequences) is not. The naive trap is treating the grid as a matrix to fix cell by cell, when each row can be summarized by a single number.

## The key observation

The row placed at position `i` (0-indexed) must have zeros in columns `i+1` through `n-1`, because those are exactly the cells above the diagonal in that row. That is equivalent to: the rightmost `1` of the row sits at column `i` or earlier (a row with no `1` qualifies for every position). So compute the rightmost `1` of every row and forget everything else.

## Approach

- Build `pos[i]` = column of the rightmost `1` in row `i`, or `-1` for an all-zero row.
- For each target position `i` from top to bottom, find the first row `j >= i` with `pos[j] <= i`.
- If none exists, the grid cannot be made valid: return `-1`.
- Otherwise add `j - i` swaps and bubble row `j` up to position `i`, shifting the rows in between down by one.

```text
pos[i] = rightmost column of a 1 in row i, or -1
ans = 0
for i in 0 .. n-1:
    k = -1
    for j in i .. n-1:
        if pos[j] <= i:
            ans += j - i
            k = j
            break
    if k == -1: return -1
    while k > i:
        swap(pos[k], pos[k-1])
        k -= 1
return ans
```

The greedy is optimal by exchange: an optimal arrangement must put some acceptable row at position `i`. If it puts a farther acceptable row `r` there while the nearest acceptable row `j` (with `j < r`) sits lower, swapping the two keeps both positions valid - `pos[r] <= i` also satisfies any later position - and does not increase the inversion count that measures adjacent swaps. So some optimal arrangement agrees with the greedy at every position.

## Complexity

- **Time:** `O(n^2)` - computing the rightmost ones is `O(n^2)`, and each of the `n` positions scans at most `n` rows and bubbles at most `n` steps.
- **Space:** `O(n)` for `pos`.

## Edge cases

- `n = 1`: the single row's rightmost `1` is at most column 0, so the answer is 0.
- A row with no `1` has `pos = -1` and can be placed anywhere for free.
- Too few rows with sufficiently small `pos`: return `-1`.
- An already valid grid: every `pos[i] <= i`, so no swaps are needed.
- Cells below the diagonal are irrelevant - only each row's rightmost `1` matters.
