Pick houses so that no two are adjacent, maximizing the loot. With `n <= 100` and non-negative values, the naive traps are greed and parity: taking the largest house first, or summing all even-indexed versus odd-indexed houses. Both fail on `[2, 1, 1, 2]`, where the best plan is the two ends (4) rather than either parity (3). Skipping one house can unlock two others, so the decision at each house depends on the best plan for the rest of the street.

## Approach

The reference is a memoized depth-first search. Let `dfs(i)` be the best total from houses `i..n-1`. At house `i` there are two mutually exclusive choices: rob it, gaining `nums[i]` and continuing at `i+2`; or skip it and continue at `i+1`. That gives the recurrence `dfs(i) = max(nums[i] + dfs(i+2), dfs(i+1))`, with `dfs(i) = 0` once `i >= n`. Without memoization this branches exponentially; caching one result per index makes each state cost `O(1)`.

```text
memo = array of -1
dfs(i):
    if i >= n: return 0
    if memo[i] == -1:
        memo[i] = max(nums[i] + dfs(i + 2), dfs(i + 1))
    return memo[i]
return dfs(0)
```

The optimal-substructure argument is the correctness proof. Any valid plan for `i..n-1` either includes house `i` or not - these cases are exhaustive and disjoint. If it includes `i`, no neighbor can be robbed, so the rest is a valid plan for `i+2`; if not, the rest is a valid plan for `i+1`. Both subproblems are solved optimally by the recursion, so their max is optimal for `i`. By induction from the base case `i >= n`, `dfs(0)` is the global optimum.

The same recurrence can be evaluated bottom-up with `f[i] = max(f[i-1], f[i-2] + nums[i])`, keeping only the last two values for `O(1)` space. The memoized version is equivalent; the array just trades space for clarity.

## Complexity

- **Time:** `O(n)` - each of the `n + 1` states is computed once.
- **Space:** `O(n)` for the memo table plus `O(n)` recursion stack.

## Edge cases

- One house: returns its value.
- Two houses: returns the larger.
- All zeros: returns `0`.
- Zero-valued houses: skipping them is free, so they never hurt.
- Empty array: `dfs(0)` hits the base case and returns `0`.
