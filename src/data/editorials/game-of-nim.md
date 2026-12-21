Standard Nim: several piles, each player removes any positive number of stones from one pile, and whoever cannot move loses; Alice moves first. With at most 7 piles of at most 7 stones, the naive trap is a plain recursive game tree - the same position is reachable through many move orders, so the tree explodes while the state space stays small. The reference solution is memoized minimax over pile states (the XOR theorem is the classic closed form, the problem's follow-up, but not what the shipped code implements).

## Approach

Represent a position by its piles and recurse: for every pile and every legal removal, make the move, ask whether the resulting position is losing for the opponent, and if so the current position is winning; otherwise it is losing. Cache results per position. The base case falls out naturally: with every pile empty the loops do not execute and the position is losing. The JavaScript reference encodes the state as a base-8 number ($\sum p_i \cdot 8^i$, valid since piles are at most 7) and memoizes in a `Map`; the Python one caches the tuple.

```text
memo = {}
dfs(piles):
    key = tuple(piles)
    if key in memo: return memo[key]
    for i in 0..n-1:
        for take in 1..piles[i]:
            piles[i] -= take
            if not dfs(piles):
                piles[i] += take
                memo[key] = true
                return true
            piles[i] += take
    memo[key] = false
    return false

return dfs(piles)
```

By induction on the total number of stones: a position is winning exactly when some move reaches a losing position, and `dfs` returns true precisely in that case; positions with no moves are losing. Cached entries are only written after that state has been fully searched, so every memo value is the correct minimax value, and the root answer decides the game under optimal play.

## Complexity

- **Time:** $O(S \cdot P)$ where $S = \prod (p_i + 1) \le 8^7 \approx 2 \cdot 10^6$ states and $P = \sum p_i \le 49$ moves examined per state.
- **Space:** $O(S)$ for the memo table, plus recursion depth of at most $P$.

## Edge cases

- One pile: Alice takes it all and wins.
- Two equal piles: losing for the mover by the mirror strategy (`[1,1]` is false).
- Three piles with XOR zero (`[1,2,3]`): losing.
- Memo keys keep the original pile order, so permutations are cached separately - correct, just not maximally shared.
- The pile array is mutated during the search and restored before every return.
- Without memoization the same state would be re-solved exponentially often.
