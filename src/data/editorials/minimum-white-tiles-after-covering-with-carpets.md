A binary string `floor` marks white tiles with `1`; you have `numCarpets` black carpets of length `carpetLen`, may overlap them, and want as few white tiles visible as possible. Both the string length and the carpet count go up to 1000, so an exponential search over placements is hopeless. Two naive traps: greedily covering the window with the most white tiles (a locally dense window can steal a carpet from two better-separated ones), and forgetting that a carpet hanging over black tiles wastes length unless it starts exactly where it is useful.

## The key observation

Look at the leftmost white tile that is not yet covered. If a carpet is used at all, there is an optimal solution in which some carpet starts exactly there: shifting a carpet that covers this tile to the right until it starts at the tile cannot expose any white tile (nothing white lies uncovered to its left), and it keeps or extends coverage to the right. So at each white tile the decision is binary - leave it visible or cover a full block starting there.

## Approach

Memoized DFS `dfs(i, j)`: the minimum visible white tiles in `floor[i:]` using at most `j` carpets.

- If `i` is past the end, return 0.
- If `floor[i] == '0'`, return `dfs(i + 1, j)` - a black tile costs nothing to leave.
- If `j == 0`, return the number of white tiles from `i` on, read from a prefix sum.
- Otherwise return `min(1 + dfs(i + 1, j), dfs(i + carpetLen, j - 1))`: leave this tile exposed, or lay a carpet over `[i, i + carpetLen)`.

```text
prefix[i] = number of '1' in floor[:i]
memo = {}
dfs(i, j):
    if i >= n: return 0
    if floor[i] == '0': return dfs(i + 1, j)
    if j == 0: return prefix[n] - prefix[i]
    if (i, j) in memo: return memo[(i, j)]
    memo[(i, j)] = min(1 + dfs(i + 1, j), dfs(i + carpetLen, j - 1))
    return memo[(i, j)]
return dfs(0, numCarpets)
```

The invariant is that `dfs(i, j)` equals the optimum for the suffix. By induction on the suffix length: black tiles are skippable for free; with no carpets every white tile shows; and for a white tile the two branches are exhaustive - either it stays visible (pay 1) or it is covered, and by the observation some optimal carpet starts at `i` and consumes exactly one carpet over the next `carpetLen` positions. Taking the minimum over both branches therefore matches the true optimum, and memoization only reuses equal subproblems.

## Complexity

- **Time:** $O(n \cdot \text{numCarpets})$ - each state is computed once with $O(1)$ work.
- **Space:** $O(n \cdot \text{numCarpets})$ for the memo table plus $O(n)$ for the prefix sums.

## Edge cases

- No white tiles: the DFS skips everything, answer 0.
- `numCarpets * carpetLen >= n`: every tile can be covered, answer 0.
- `carpetLen = 1`: each carpet hides at most one tile.
- All ones: non-overlapping placement is optimal, answer `max(0, n - numCarpets * carpetLen)`.
- A carpet near the right edge: `dfs` returns 0 past the end, so it simply covers fewer tiles.
- More carpets than white tiles: answer 0.
- Black gaps: a carpet may span them; only the whites it covers matter.
