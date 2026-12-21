Two players alternate flipping `"++"` into `"--"`; whoever cannot move loses. Given the starting string, decide whether the first player can force a win. Length is at most 60 with at most 20 consecutive `'+'`, which hints that the state space, while exponential in principle, is small enough to search with memoization. The naive trap is to simulate moves greedily - a move that looks good can hand the opponent a winning reply - so the game must be evaluated as a proper minimax.

## Approach

Encode the string as a bitmask: bit `i` is set when `currentState[i] == '+'`. A move chooses `i` with both bit `i` and bit `i+1` set and clears both (XOR with `1 << i | 1 << (i+1)`).

A position is winning if at least one move leads to a losing position, and losing if there are no moves or every move leads to a winning one. A memoized DFS over masks computes exactly that:

```text
dfs(mask):
    if mask in memo: return memo[mask]
    for i from 0 to n - 2:
        if bits i and i+1 are set:
            if not dfs(mask xor (1<<i) xor (1<<(i+1))):
                memo[mask] = true; return true
    memo[mask] = false; return false
```

Each move deletes two set bits, so the game graph is acyclic and the recursion terminates. The memo stores the minimax value of a position once, and every path that reaches the same mask reuses it.

The correctness argument is induction on the number of remaining pairs. With no `"++"` left, the player to move has no move and loses, which is what the loop returns. Otherwise `dfs` returns true exactly when some child is losing; by induction the child values are correct, so the current value is the correct minimax value. The first player wins exactly when `dfs(initial mask)` is true.

## Complexity

- **Time:** `O(n * S)`, where `S` is the number of reachable masks - each state scans up to `n - 1` moves. In the worst case `S` is exponential in the number of `'+'`, which is why the problem bounds consecutive `'+'` to 20; memoization collapses the many move orders that reach the same position.
- **Space:** `O(S)` for the memo plus `O(n)` recursion depth.

## Edge cases

- No `"++"`: the first player cannot move and loses, so `false`.
- `"++"`: one move empties the board, so the opponent has nothing - `true`.
- `"++++"`: flipping the middle pair leaves `"+--+"` with no moves, so `true`.
- Runs separated by `'-'`: they are independent subgames, and the mask search handles the combination automatically.
