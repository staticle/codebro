Two players alternately take an unused integer from `1` to `maxChoosableInteger`, adding it to a running total; whoever makes the total reach or exceed `desiredTotal` wins. Return whether the first player can force a win under optimal play.

The naive trap is to search all move orderings - with `max = 20` that is `20!` sequences. Even memoizing on `(mask, total)` wastes a dimension: the total is not independent information.

## The key observation

The game state is fully described by the set of numbers already used, because the running total is just the sum of that set. That set is a bitmask with at most `2^20` values, so one memo table over masks suffices.

A position is winning for the player to move if some legal move either reaches the target immediately or leaves the opponent in a losing position. Otherwise it is losing. There is also a cheap precheck: if `1 + 2 + ... + max < desiredTotal`, the target can never be reached, and LeetCode's convention is that the first player then loses - return `false`.

## Approach

- If `max * (max + 1) / 2 < desiredTotal`, return `false`.
- `dfs(mask, total)`: try each `i` from `1` to `max` not in `mask`.
- If `total + i >= desiredTotal`, taking `i` wins at once → `true`.
- Otherwise recurse on `mask | (1 << i)` with `total + i`; if that state is losing for the opponent, return `true`.
- If no move works, memoize and return `false`.
- Answer: `dfs(0, 0)`.

The Python reference caches on `(mask, total)`; the Java one stores only `mask`, which is sound because `total` is a function of `mask`.

```text
if max * (max + 1) / 2 < desired: return false
memo = {}
dfs(mask, total):
    if mask in memo: return memo[mask]
    for i in 1..max:
        if i not in mask:
            if total + i >= desired or not dfs(mask | bit(i), total + i):
                memo[mask] = true
                return true
    memo[mask] = false
    return false
return dfs(0, 0)
```

By induction on the number of unused numbers. If a move reaches the target, the player to move wins immediately, so `true` is correct. Otherwise a move is winning exactly when the resulting position is losing for the opponent, which the recursive call decides by the induction hypothesis. The loop returns `true` iff some such move exists, `false` otherwise. Memoization is sound because the running total is determined by the mask, so two paths reaching the same mask are the same position. The precheck is correct because no sequence can exceed the sum of all numbers.

## Complexity

- **Time:** `O(2^max * max)` - each mask is solved once, trying at most `max` moves.
- **Space:** `O(2^max)` for the memo table plus `O(max)` recursion depth.

## Edge cases

- `desiredTotal = 0`: already reached, so the first player wins (`true`) - the reference returns `true` on the first attempted move.
- `desiredTotal = 1`: the first player takes `1` and wins.
- Total sum below the target: always `false`.
- `max = 1`: the only number is taken first; the answer depends on whether `1 >= desiredTotal`.
- Overshooting still wins - the check is `>=`, not `==`.
