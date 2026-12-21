An `n x n` grid holds towers of unit cubes: `grid[i][j]` is the height at that cell. Return the total exposed surface area of the glued shape, including the bottom. With `n <= 50` and heights up to 50 there are at most 125,000 cubes, so even iterating cubes is fine - the trap is counting six faces per cube and subtracting shared faces inconsistently, or forgetting that the bottom faces count.

## The key observation

A tower of height `v` contributes `4v + 2` faces on its own: four vertical faces per layer, plus one top and one bottom. Two adjacent towers of heights `v` and `w` share `min(v, w)` unit squares; each shared square hides one face on each tower, so the pair removes `2 * min(v, w)` faces. If every pair is handled exactly once - by only looking up and left - the total is a simple sum.

## Approach

- For every cell with `v > 0`, add `2 + 4v`.
- If the cell has an upper neighbor, subtract `2 * min(v, above)`.
- If it has a left neighbor, subtract `2 * min(v, left)`.
- Return the accumulated total.

```text
ans = 0
for i in 0..n-1:
    for j in 0..n-1:
        v = grid[i][j]
        if v == 0: continue
        ans += 2 + 4 * v
        if i > 0: ans -= 2 * min(v, grid[i-1][j])
        if j > 0: ans -= 2 * min(v, grid[i][j-1])
return ans
```

Start from the sum of the areas of each non-empty tower in isolation: `2` for the top and bottom caps and `4v` for the side walls, one unit per layer in each of four directions. For an adjacent pair of heights `v, w`, the glued region is exactly `min(v, w)` squares; each square was counted once as a side face of each tower, so subtracting `2 * min(v, w)` leaves precisely the exposed faces. Each unordered pair of adjacent cells is processed once because only the up and left neighbors are consulted, so no interface is subtracted twice. Cells of height zero contribute nothing and have no faces to share.

## Complexity

- **Time:** `O(n^2)` - each of the `n^2` cells is processed once with constant work.
- **Space:** `O(1)` extra beyond the input.

## Edge cases

- All zeros: area 0.
- A single cube: `2 + 4 = 6`.
- A single tower of height `v`: `4v + 2`.
- Equal adjacent heights: the whole shared wall is subtracted.
- Different heights: only the shorter part is hidden.
- One row or one column: the missing neighbors are skipped by the index guards.
