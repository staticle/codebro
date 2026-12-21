We must cover an $n \times m$ rectangle with the fewest axis-aligned squares with integer sides. Both dimensions are at most 13, so the numbers are small, but there is no simple formula and greedily cutting off the largest square is not optimal. The workable idea is an exhaustive search over tilings, pruned hard: fill the rectangle cell by cell in row-major order and branch only on squares covering the first empty cell.

## Approach

Keep one bitmask per row, where bit $j$ of `filled[i]` means cell $(i,j)$ is covered. The state is the first empty cell in row-major order, `(i, j)`, plus the number of squares placed, `t`.

Every cell before `(i,j)` is covered and none after it is, so the square covering `(i,j)` in any completion must have its top-left corner exactly there: it cannot extend up or left into covered cells. Its side $w$ is bounded by the run of empty cells going down from `(i,j)` and the run going right, so the maximum is `mx = min(r, c)`. Try every $w$ from 1 to `mx`, cover that $w \times w$ block, and recurse from `(i, j + w)` with `t + 1`.

When `j` reaches `m`, move to `(i + 1, 0)`; when `i` reaches `n`, a tiling is complete and `ans` is set to `t`. The initial bound `ans = n * m` is attainable with all $1 \times 1$ squares. A branch is skipped when `t + 1 >= ans`, because it cannot beat the best tiling found.

The reference marks only the new border of each square, so before branch $w$ the whole $w \times w$ block is set, and one XOR pass over the `mx × mx` block clears everything afterwards.

```text
ans = n * m
filled = [0] * n

dfs(i, j, t):
    if j == m: i += 1; j = 0
    if i == n: ans = t; return
    if filled[i] has bit j: dfs(i, j + 1, t); return
    if t + 1 >= ans: return
    r = empty run downward from (i, j)
    c = empty run rightward from (i, j)
    mx = min(r, c)
    for w in 1..mx:
        cover the w x w block at (i, j)
        dfs(i, j + w, t + 1)
    clear the mx x mx block at (i, j)

dfs(0, 0, 0)
return ans
```

The invariant is that before each call every cell before `(i,j)` is covered, every cell from `(i,j)` onward is free, and `t` squares are placed. The branching tries every possible side for the square on `(i,j)`, and every tiling contains exactly one such square, so the recursion visits every tiling of the free region. `ans` only decreases and is updated only by complete tilings, while the prune discards branches whose partial cost cannot improve it. Hence the final `ans` is the minimum.

## Complexity

- **Time:** exponential in the worst case - up to 13 branches per square and up to $nm$ squares, though the pruning and the small board keep it fast in practice.
- **Space:** $O(nm)$ for the recursion stack and $O(n)$ words for the row bitmasks.

## Edge cases

- $n = m$: one square; the first branch already finds it.
- $n = 1$ or $m = 1$: only $1 \times 1$ squares fit, so the answer is the longer side.
- $2 \times 3$: three squares (one $2 \times 2$ plus two $1 \times 1$).
- $11 \times 13$: the hard case; only the search finds the answer of 6.
- The board need not be square.
