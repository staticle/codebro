Each hit erases a brick, and then every brick no longer connected to the top row falls away immediately. Simulating this forward means recomputing stability from the top after every hit: with a `200 x 200` grid and up to `4 * 10^4` hits that is far too slow.

## The key observation

Deleting bricks is hard, but adding them is easy for a union-find. Run the hits backwards: start from the final grid with every hit brick already removed, then put the bricks back one at a time. Adding a brick can only merge components, and the number of bricks that become connected to the ceiling when the `k`-th hit is undone is exactly the number that fell because of it.

## Approach

- Copy the grid to `g` and erase every hit cell from it.
- Use a DSU over the `m * n` cells plus one virtual ceiling node `total = m * n`; `size[]` tracks component sizes, so the ceiling component's size counts the stable bricks plus the ceiling.
- In the final grid, union every top-row brick with the ceiling, then scan row-major and union each brick with its upper and left neighbours - every adjacency is covered once.
- Walk the hits in reverse. If the original grid had no brick there, skip it - erasing empty space changes nothing. Otherwise restore `g[i][j] = 1`, record `prev = size[find(total)]`, union with the ceiling if `i == 0`, union with each of the four neighbouring bricks, and set `ans[k] = max(0, size[find(total)] - prev - 1)`.

```text
g = copy of grid; for each hit: g[i][j] = 0
DSU over m*n + 1 nodes, ceiling = m*n, size = 1 everywhere
for j in 0..n-1: if g[0][j] == 1: union(j, ceiling)
for i = 1..m-1, j = 0..n-1:
    if g[i][j] == 0: continue
    if g[i-1][j] == 1: union(i*n+j, (i-1)*n+j)
    if j > 0 and g[i][j-1] == 1: union(i*n+j, i*n+j-1)
ans = [0] * len(hits)
for k = len(hits)-1 down to 0:
    i, j = hits[k]
    if grid[i][j] == 0: continue
    g[i][j] = 1
    prev = size[find(ceiling)]
    if i == 0: union(j, ceiling)
    for each 4-neighbour (x, y) with g[x][y] == 1: union(i*n+j, x*n+y)
    ans[k] = max(0, size[find(ceiling)] - prev - 1)
return ans
```

After undoing hits `k+1 .. h-1`, the grid equals the forward grid right after hit `k`. When the brick of hit `k` is restored, the ceiling component grows by exactly the bricks whose only connection to the top ran through that brick - in the forward direction those are precisely the bricks that fell when it was erased. Subtracting one for the restored brick itself and clamping at zero gives the count (a restored brick that is not itself stable merges nothing into the ceiling, and the clamp keeps that at `0`).

## Complexity

- **Time:** `O((m n + h) α)` - building the final DSU touches every cell once, and each hit performs a constant number of near-constant union-find operations.
- **Space:** `O(m n)` for the DSU arrays and the grid copy.

## Edge cases

- A hit on an empty cell: answer `0`, nothing changes.
- Hitting a top-row brick: only its now-unstable neighbours count, not the erased brick.
- `m = 1`: every brick touches the top, so nothing ever falls.
- Several hits inside one cluster: each answer counts only what that hit detached.
- All bricks eventually erased: the last restored brick reconnects the rest.
