Stones sit at given positions in increasing order; the frog starts at 0 and must land on the last stone. The first jump is exactly 1, and after a jump of `k` the next must be `k - 1`, `k`, or `k + 1`, always forward. The naive trap is a greedy "always try `k + 1`" or re-exploring the same `(stone, last jump)` pair exponentially often. That pair is the entire state, so memoize it.

## Approach

1. Build a map from stone position to its index, so positions up to `2^31 - 1` never need to index an array.
2. `dfs(i, k)`: if `i` is the last stone, return true. Otherwise try `j` in `{k - 1, k, k + 1}`; when `j > 0` and the stone at `stones[i] + j` exists, recurse there with last jump `j`, returning true if any attempt succeeds.
3. Memoize each `(i, k)` result. Start with `dfs(0, 0)`: with `k = 0` the only legal `j` is 1, which encodes the forced first jump.

```text
pos = {stone: index}
memo = {}
dfs(i, k):
    if i == n - 1: return true
    if (i, k) in memo: return memo[(i, k)]
    for j in [k - 1, k, k + 1]:
        if j > 0 and stones[i] + j in pos and dfs(pos[stones[i] + j], j):
            memo[(i, k)] = true; return true
    memo[(i, k)] = false; return false
return dfs(0, 0)
```

By induction on the recursion, `dfs(i, k)` returns true exactly when the last stone is reachable from stone `i` after a jump of `k`. The base case is `i = n - 1`. Otherwise a legal next move is precisely a jump `j` in `{k - 1, k, k + 1}` with `j > 0` onto an existing stone, and the recursive call checks the rest - the disjunction covers every legal sequence. Because `j > 0` each call moves strictly forward, so the recursion terminates, and memoization returns the same value for an already-solved state. Starting at `(0, 0)` allows only the jump of 1 as the first move, as required.

## Complexity

- **Time:** `O(n^2)` worst case - states are pairs `(i, k)`; per stone there are `O(n)` distinct reachable jumps (each comes from a predecessor), and each state tries three moves.
- **Space:** `O(n^2)` for the memo table, plus `O(n)` for the position map and recursion depth.

## Edge cases

- `stones[1] != 1`: impossible, since the first jump must be 1; the initial call fails immediately.
- Two stones `[0, 1]`: true; `[0, 2]`: false.
- Huge positions (`2^31 - 1`): handled by the hash map, never by array indexing.
- `k = 1`: the candidate `0` is rejected by the `j > 0` guard.
- No cycles are possible, since every jump is strictly forward.
