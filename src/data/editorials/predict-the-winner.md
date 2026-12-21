Two players alternately take an end of `nums` until it is empty, both playing optimally; return true if Player 1's score is at least Player 2's, since a tie counts as a win. `n <= 20` permits exponential play, but the naive trap is the greedy move `max(nums[i], nums[j])`: in `[1, 5, 233, 7]` grabbing 7 hands 233 to the opponent. Tracking both scores separately also bloats the state.

## The key observation

Only the difference matters. Let `D(i, j)` be the best score difference (player to move minus the other player) obtainable from `nums[i..j]`. Taking the left end gives `nums[i] - D(i+1, j)`: the opponent then moves on the rest, and their advantage is subtracted. Taking the right gives `nums[j] - D(i, j-1)`. The player to move picks the better of the two, and an empty range is 0. Player 1 wins exactly when `D(0, n-1) >= 0`.

## Approach

- Memoize `dfs(i, j)` over the `O(n^2)` intervals.
- Base case `i > j`: return 0.
- Otherwise return `max(nums[i] - dfs(i+1, j), nums[j] - dfs(i, j-1))`.
- The answer is `dfs(0, n-1) >= 0`.

```text
memo = {}
dfs(i, j):
    if i > j: return 0
    if (i, j) in memo: return memo[(i, j)]
    left = nums[i] - dfs(i+1, j)
    right = nums[j] - dfs(i, j-1)
    memo[(i, j)] = max(left, right)
    return memo[(i, j)]

return dfs(0, len(nums)-1) >= 0
```

By induction on the interval length. For an empty interval the difference is 0. For a non-empty interval the mover must take one end. If they take the left, the opponent plays optimally on `[i+1, j]` and achieves advantage `D(i+1, j)` from their perspective, so the mover's net difference is `nums[i] - D(i+1, j)`; the right end is symmetric. Maximizing over the two legal first moves gives the optimal difference, because each player maximizing their own difference is exactly optimal play in a zero-sum game. Memoization returns the same value for the same interval, and `>= 0` implements the tie rule.

## Complexity

- **Time:** `O(n^2)` - two choices per interval, each state computed once.
- **Space:** `O(n^2)` - the memo table, plus `O(n)` recursion depth.

## Edge cases

- `n = 1`: the mover takes the only element, the difference is non-negative, so `true`.
- All zeros or all equal values: the difference is 0 or positive, so `true`.
- `[1, 5, 2]`: `false`, because the opponent can always take 5.
- `[1, 5, 233, 7]`: `true`.
- Values up to $10^7$: the sum fits 32 bits for `n = 20`.
