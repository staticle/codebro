Alice and Bob alternate taking the whole leftmost or rightmost pile, Alice first, and the player with more stones wins. The row has an even number of piles and an odd total, so there are no ties. Naive traps are the full game tree - `2^n` leaves with `n` up to 500 - and greedy play, since taking the larger end can hand the opponent a better row. The reference computes the optimal score difference with memoized minimax over subarrays.

## Approach

- Define `dfs(i, j)` as the best final score difference (current player minus opponent) obtainable from `piles[i..j]`.
- An empty range has value 0.
- Taking the left pile scores `piles[i]` now, then the opponent moves on `[i+1, j]`; from their perspective that range is worth `dfs(i+1, j)`, so our net is `piles[i] - dfs(i+1, j)`. Likewise the right option is `piles[j] - dfs(i, j-1)`.
- Memoize the maximum of the two in an `n x n` table.
- Return `dfs(0, n-1) > 0`: a positive difference means Alice ends with more stones.

```text
dfs(i, j):
    if i > j: return 0
    if f[i][j] is computed: return f[i][j]
    takeLeft  = piles[i] - dfs(i + 1, j)
    takeRight = piles[j] - dfs(i, j - 1)
    f[i][j] = max(takeLeft, takeRight)
    return f[i][j]

return dfs(0, n - 1) > 0
```

The invariant is that `dfs(i, j)` equals the value of the zero-sum game on `piles[i..j]` for the player to move, measured as their final stones minus the opponent's. For an empty range it is 0. For a nonempty range the mover takes one end, the roles swap, and by induction the opponent can secure `dfs` of the remainder; the mover's net is therefore the taken pile minus that value. Maximizing over the two legal moves is exactly optimal play, and at the root the mover is Alice, so a positive value is a win.

## Complexity

- **Time:** `O(n^2)` - each of the `n(n+1)/2` subarrays is solved once with `O(1)` work.
- **Space:** `O(n^2)` for the memo table plus `O(n)` recursion depth.

## Edge cases

- `n = 2`: Alice simply takes the larger pile, and the odd total guarantees a win.
- `i == j`: one pile remains and the transition returns it.
- A subarray can have value 0 (for example `[1, 1]`); ports that use 0 as "not computed" merely recompute it and get the same answer.
- All piles equal: Alice wins by exactly one pile.
- There is a parity argument that Alice always wins for even-length rows; the DP does not rely on it, so it also covers variants without that guarantee.
