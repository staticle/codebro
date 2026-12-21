Starting at the apex, each step moves to the entry directly below or below-and-right, and we want the smallest total. Greedy fails immediately: picking the smaller of the two children can lead into a huge suffix. On `[[2],[3,4],[6,5,7],[4,1,8,3]]`, `3` beats `4` locally, but the best path through `3` is `2+3+5+1 = 11`, while greedy would take `6` next. Enumerating all `2^(n-1)` paths is exponential.

## Approach

Work bottom-up. Let `f[i][j]` be the minimum path sum from cell `(i, j)` down to the last row. The last row has nothing below it, so `f[n-1][j] = triangle[n-1][j]`. For a cell above, the next step is either to `(i+1, j)` or `(i+1, j+1)`, and after that step we are free to play optimally:

`f[i][j] = triangle[i][j] + min(f[i+1][j], f[i+1][j+1])`.

The reference allocates an `(n+1) x (n+1)` zero table so the last row can use the all-zero sentinel row `n` - the recurrence stays uniform because both candidates are zero there. Only row `i+1` is ever read, so a single `O(n)` array updated in place (left to right) gives the follow-up.

```text
n = len(triangle)
f = (n + 1) x (n + 1) zeros
for i = n-1 down to 0:
    for j = 0..i:
        f[i][j] = triangle[i][j] + min(f[i+1][j], f[i+1][j+1])
return f[0][0]
```

Optimal substructure: any path from `(i,j)` to the bottom starts with one of the two children and then follows some path from there. Replacing that suffix with an optimal one can only lower the sum, so the minimum over both children of (cell value + best suffix) is exactly the best path from `(i,j)`. Inducting upward from the last row proves every `f[i][j]`, in particular `f[0][0]`, is optimal.

## Complexity

- **Time:** `O(n^2)` - one transition per cell of the triangle.
- **Space:** `O(n^2)` as written, reducible to `O(n)` with a single row.

## Edge cases

- `[[-10]]`: the loop runs once with sentinel zeros, giving `-10`.
- Negative entries everywhere: `min` handles them, and the sentinel row only affects the last row, which must return its own value.
- The constraints guarantee `triangle[i]` has one more entry than `triangle[i-1]`, so `(i+1, j+1)` is always in range.
