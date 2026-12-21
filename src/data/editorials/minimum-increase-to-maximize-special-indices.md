Index `i` is special when it strictly exceeds both neighbors, and the only operation is incrementing a single element by 1. The goal is lexicographic: maximize the number of special indices first, then minimize the increments. Two facts shape the solution: adjacent indices can never both be special (they would have to exceed each other), and since selected indices are non-adjacent, a chosen index's neighbors are never incremented - so the cost of making `i` special is fixed by the original array: `max(0, max(nums[i-1], nums[i+1]) + 1 - nums[i])`.

## The key observation

Special indices form a non-adjacent subset of `{1, ..., n-2}`. The maximum size is `ceil((n-2)/2)`: when `n-2` is odd, the odd-indexed selection `{1, 3, 5, ...}` is the unique maximum; when `n-2` is even, the maximum selections are exactly "alternate from index 1, optionally switching to the even parity once" - odds before a cut point, evens after it. Minimizing cost among these selections is the whole problem.

## Approach

A memoized DFS walks candidate indices left to right. At candidate `i`, either take it - pay its fixed cost and jump to `i + 2` - or, if the one-time flag `j` is set, skip it and continue from `i + 1`, consuming the flag. The flag is seeded to 1 exactly when `n` is even (the case with multiple maximum selections) and propagates through take-branches, so a run alternates by two with at most one parity shift. The DFS returns the minimum total cost among maximum-cardinality selections.

```text
cost(i) = max(0, max(nums[i-1], nums[i+1]) + 1 - nums[i])

dfs(i, j):
    if i >= n - 1: return 0
    ans = cost(i) + dfs(i + 2, j)
    if j: ans = min(ans, dfs(i + 1, 0))
    return ans

return dfs(1, 1 if n is even else 0)
```

Every path through the DFS selects a maximum-cardinality non-adjacent set: taking jumps by two, and the single permitted skip shifts the parity of the remaining run exactly once, which enumerates precisely the families of maximum selections described above. Because selections are non-adjacent, each chosen index's neighbors keep their original values, costs are independent and exact, and incrementing a chosen index can never disturb another chosen index. Incrementing unchosen indices only adds cost, so an optimal solution increments exactly the selected set. Example: `[5, 2, 1, 4, 3]` picks indices 1 and 3 with costs 4 and 0, totaling 4; `[2, 1, 1, 3]` compares taking index 1 (cost 2) against the shifted selection taking index 2 (cost 3) and returns 2.

## Complexity

- **Time:** `O(n)` - at most `2n` memo states, `O(1)` work each.
- **Space:** `O(n)` for the memo table.

## Edge cases

- `n = 3`: index 1 is the only candidate; the answer is its cost.
- Plateaus: strict `>` means equal neighbors disqualify an index as special.
- Already-peaked indices cost 0 to activate.
- Values up to `10^9` and `n` up to `10^5` push totals toward `10^14`: use 64-bit integers.
- Odd `n`: no skip is offered; the odd-indexed selection is already the unique maximum.
