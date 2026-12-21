Two squares of equal side `k` must cover only `1` cells and share no cell; maximize the area `k^2` of each. With `m, n <= 500` there are 250,000 cells, so trying all pairs of squares is `O((mn)^2)`, and binary-searching `k` while checking "two disjoint squares of side `k` exist" still needs a real overlap test - counting squares is not enough, since two maximal squares can overlap.

## The key observation

Two axis-aligned non-overlapping squares are always separable by a horizontal or a vertical line: if their row spans are disjoint the separating line is horizontal; if the row spans overlap they must be column-separated. So the optimum is a cut: fix a line, take the largest square entirely on each side, and the answer is the maximum over cuts of `min(best above, best below)^2`. Vertical cuts are handled by running the same scan on the transpose.

## Approach

`calc(mat)` does two DP sweeps and one scan:

- Backward sweep: `f[i][j]` = side of the largest square with top-left corner `(i, j)` (min of the three relevant neighbors plus one); `suf[i]` = largest side among squares whose top row is `>= i`.
- Forward sweep over a padded grid: `f` = largest square ending at each cell; `pre[i]` = largest side among squares whose bottom row is `<= i - 1`.
- For every cut `i` between rows `i - 1` and `i`: `ans = max(ans, min(pre[i], suf[i])^2)`.

The answer is `max(calc(mat), calc(transpose(mat)))`.

```text
calc(mat):
    backward: f[i][j] = min(f[i+1][j], f[i][j+1], f[i+1][j+1]) + 1 when mat[i][j] == 1
              suf[i] = max(suf[i+1], max over j of f[i][j])
    forward (padded): f = largest square ending at each cell
                      pre[i] = max(pre[i-1], max over j of f ending at row i-1)
    ans = 0
    for cut i in 1..m-1:
        ans = max(ans, min(pre[i], suf[i])^2)
    return ans
return max(calc(mat), calc(transpose(mat)))
```

For a cut `i`, `pre[i]` and `suf[i]` are realized by squares lying entirely above and entirely below the line, so two squares of side `min(pre[i], suf[i])` exist on opposite sides - any side-`t` square fits inside a side-`>= t` square - which is a valid pair. Conversely, any valid pair is separable by some horizontal or vertical line; at that cut both `pre` and `suf` are at least the pair's side, so the scan records at least that area. Both directions give exactness.

## Complexity

- **Time:** `O(m n)` per orientation for the two DP sweeps and the scan, run twice.
- **Space:** `O(m n)` for the DP grid.

## Edge cases

- A single row or column: `calc` has no cuts in that orientation and returns 0; the transpose gives the other orientation its chance.
- Fewer than two `1` cells: no pair exists, answer 0.
- Two maximal squares that overlap: the cut rule silently forbids pairing them.
- `[[0,0],[0,1]]`: only one usable cell, answer 0.
- Cuts always leave at least one row on each side (`i` runs `1..m-1`).
