A knight stands on a 50x50 board with up to 15 pawns; Alice and Bob alternate, and on each turn the player picks any remaining pawn and captures it along a shortest knight path. Alice maximizes the total number of moves until no pawn remains, Bob minimizes it. The traps are a naive game search that re-explores the same positions exponentially, a fresh BFS on every capture, and greedy play ("Alice takes the farthest pawn") that ignores how the capture relocates the knight for the rest of the game.

## The key observation

Between turns the knight stands on the cell of the pawn just captured (or on the start), so only n+1 squares ever serve as origins. The board is small enough to precompute all capture costs with one BFS per origin. What remains is a finite minimax game whose state is (last origin, set of remaining pawns, whose turn).

## Approach

- Append the start to `positions` as index n.
- For every origin, BFS over the 2500 squares using the 8 knight moves and store `dist[origin][x][y]`.
- `dfs(last, mask, alice)` returns the optimal total from this state: 0 when `mask` is empty; on Alice's turn the maximum over remaining pawns i of `dist[last][i] + dfs(i, mask without i, Bob)`; on Bob's turn the minimum.
- Memoize on `(last, mask, turn)` and answer `dfs(n, full mask, Alice)`.

```text
positions.append((kx, ky)); n = len(positions) - 1
for o in 0..n: BFS from positions[o] over 50x50 -> dist[o]

dfs(last, mask, alice):
    if mask == 0: return 0
    best = -inf if alice else +inf
    for i in 0..n-1 with bit i in mask:
        t = dist[last][positions[i]] + dfs(i, mask ^ (1 << i), not alice)
        best = max(best, t) if alice else min(best, t)
    return best

return dfs(n, (1 << n) - 1, true)
```

The invariant is that `dfs(last, mask, turn)` is the value of the game when the knight is on `last`, exactly the pawns in `mask` remain, and `turn` moves next. Capturing pawn i costs exactly `dist[last][i]`: the player may choose any pawn and takes a shortest path, and passing other pawns captures nothing, so no detour can help. Each legal capture leads to a smaller mask, and max/min over all of them is optimal by induction on the popcount. Memoization only merges states with identical futures, so it cannot change the value.

## Complexity

- **Time:** `O((n+1) * 2500 * 8 + n^2 * 2^n)` - the BFS precomputation plus at most `n * 2^n * 2` game states with n choices each.
- **Space:** `O((n+1) * 2500)` for distances and `O(n * 2^n)` for the memo.

## Edge cases

- One pawn: Alice captures it, the answer is the BFS distance from the start.
- The knight graph on 50x50 is connected, so every pawn is reachable.
- Constraints guarantee no pawn sits on the start, so all origins are distinct.
- Alice always moves first from index n; with one pawn Bob never moves.
- `n = 15`: about one million memo entries, the intended limit.
