Mouse starts at node `1`, cat at node `2`, hole at node `0`, on an undirected graph; the mouse moves first and players alternate along edges. The cat may never enter the hole, capture ends the game for the cat, reaching the hole ends it for the mouse, and a repeated position with the same player to move is a draw. Return `1`, `2` or `0` under optimal play. The naive trap is plain minimax: the graph has cycles, so the recursion never bottoms out, and a depth cutoff would mislabel true draws as wins or losses.

## The key observation

The game state is `(mouse, cat, turn)` - at most `n^2 * 2` states - and the state graph is finite. Terminal states are known outright, and from a terminal we can walk backwards: a state is a win for a player if some move leads to that player's win, and a loss if every move leads to the opponent's win. States that never resolve are draws, because both players can always avoid losing by staying in unresolved states. This is retrograde analysis: reverse BFS guided by out-degrees.

## Approach

Initialize `result[m][c][turn] = 0` (unknown) and `degree[m][c][turn]` to the number of legal moves - for the cat, excluding edges into the hole. Seed the queue with every `(0, c, turn)` as a mouse win and every `(m, m, turn)` as a cat win (`m, c >= 1`). Pop a resolved state with result `t`; its predecessors are the states that could move into it, which have the opposite turn. If the predecessor's turn is the cat's, the cat came from a neighbour of `c` (skipping the hole); if it is the mouse's, the mouse came from a neighbour of `m`. For each predecessor still unknown: if `t` is the win of the player who moves there, mark it `t` immediately; otherwise decrement its degree and, when the degree hits zero, every move has been resolved without a win for the mover, so mark it `t` too. Whatever stays unknown is a draw.

```text
result[.][.][.] = 0; degree = legal move counts (cat excludes hole)
q = all terminal states with their winners
while q not empty:
    (m, c, turn) = pop
    t = result[m][c][turn]
    for each predecessor (pm, pc, pt) of (m, c, turn):
        if result[pm][pc][pt] != 0: continue
        if t is a win for the player moving at pt: result[pm][pc][pt] = t; push
        else: degree[pm][pc][pt] -= 1
              if degree[pm][pc][pt] == 0: result[pm][pc][pt] = t; push
return result[1][2][mouse_turn]
```

Every state marked in the BFS has a justified forced outcome: either one move reaches the mover's win, or all moves are exhausted and none wins. Unmarked states are draws - each player can keep choosing unmarked successors forever, and a repeat is a draw - so the three-way classification matches optimal play.

## Complexity

- **Time:** `O(n^3)` worst case - `O(n^2)` states, each edge of the state graph examined once when its endpoint is resolved, and a state has up to `n` moves.
- **Space:** `O(n^2)` - the result and degree tables plus the queue.

## Edge cases

- The first sample graph is a draw, so unresolved states must be returned as `0`.
- The cat cannot move to node `0`, so that edge is excluded from its degree.
- A state where the mouse is at the hole is a mouse win regardless of the cat's position or turn.
- `m == c` with `m >= 1` is a cat win for both turns; `(0, 0, turn)` is never a real state.
