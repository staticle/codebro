An `n x n` grid (`n <= 100`, values up to 10^9) starts white. One operation picks `(i, j)` and colors black every cell of column `j` from row 0 through row `i`. The score is the sum of white cells that have a black horizontally adjacent cell. Maximize it. The trap is treating the operations as local choices: what matters is only the final black set of each column, and that set is always a prefix.

## The key observation

After any operations, column `j` is black exactly on rows `0..h_j-1` for some height `h_j` in `[0, n]` (one operation at row `h_j - 1` realizes it, or none when `h_j = 0`). So the task is choosing heights `h_0..h_{n-1}`. A white cell `(r, j)` (meaning `r >= h_j`) scores iff `r < h_{j-1}` or `r < h_{j+1}`. With boundary heights `h_{-1} = h_n = 0` and column prefix sums `S_j(t) = sum of grid[0..t-1][j]`, column `j` contributes `max(0, S_j(max(h_{j-1}, h_{j+1})) - S_j(h_j))`.

## Approach

Dynamic programming over columns with state `(h_j, h_{j-1})`: `f[a][b]` is the best score for columns `0..j-1` given `h_j = a` and `h_{j-1} = b`, initialized as `f[h][0] = 0`. When column `j` is processed and `h_{j+1} = hp` is chosen:

`g[hp][h1] = max over h2 of f[h1][h2] + max(0, S_j(max(h2, hp)) - S_j(h1))`

That is O(n) per state, O(n^4) overall. Split the maximum over `h2` at `hp`:

- `h2 <= hp`: the contribution is `max(0, S_j(hp) - S_j(h1))`, independent of `h2`, so a prefix maximum of `f[h1][...]` serves all of them.
- `h2 > hp`: the contribution is `max(0, S_j(h2) - S_j(h1))`, so a suffix maximum of `f[h1][h2] + max(0, S_j(h2) - S_j(h1))` serves these.

```text
S[j][t] = sum of grid[0..t-1][j]
f = (n+1) x (n+1) matrix filled with -infinity
for h in 0..n:
    f[h][0] = 0
for j in 0..n-2:
    g = (n+1) x (n+1) matrix filled with -infinity
    for h1 in 0..n:
        pre[t] = max(f[h1][0..t])
        suf[t] = max over h2 >= t of f[h1][h2] + max(0, S[j][h2] - S[j][h1])
        for hp in 0..n:
            g[hp][h1] = max(pre[hp] + max(0, S[j][hp] - S[j][h1]), suf[hp + 1])
    f = g
ans = 0
for h1, h2:
    ans = max(ans, f[h1][h2] + max(0, S[n-1][h2] - S[n-1][h1]))
return ans
```

The invariant is that after processing columns `0..j-1`, `f[a][b]` equals the maximum contribution of those columns over all height assignments with `h_j = a`, `h_{j-1} = b`. Column `j`'s contribution depends only on `(h_{j-1}, h_j, h_{j+1}) = (h2, h1, hp)`, and the pre/suf split covers every `h2` exactly once in the two cases `h2 <= hp` and `h2 > hp`. The last column is added the same way with `h_n = 0`. Every height profile is realizable, so the maximum over final states is the answer.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` per column after the pre/suf optimization.
- **Space:** `O(n^2)` for the two DP layers plus the prefix sums.

## Edge cases

- `n = 1`: the loop is empty and the answer is 0.
- An all-zero grid: 0.
- `max(0, ...)` matters: a neighbor's black prefix shorter than the current column's contributes nothing.
- A fully black column (`h = n`) scores nothing itself but can raise a neighbor's score.
- Values up to 10^9 over 10^4 cells need a 64-bit result.
