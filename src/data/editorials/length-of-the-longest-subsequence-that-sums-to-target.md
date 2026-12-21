Given up to 1000 positive integers and a target up to 1000, return the length of the longest subsequence whose sum is exactly `target`, or -1 if none exists. This is a 0/1 knapsack where the value being maximized is the item count. Greedy is the trap: taking small elements first can overshoot or miss the target entirely - for `[1,2,2]` and target 4, a greedy 1 + 2 = 3 is stuck while 2 + 2 = 4 has length 2. What matters is the exact sum reached, not how close it is.

## Approach

Let `f[i][j]` be the maximum number of elements from the first $i$ numbers whose sum is exactly $j$, or negative infinity when $j$ is unreachable. For the empty prefix only sum 0 is reachable, with length 0. Item $i$ with value $x$ can be skipped, keeping `f[i-1][j]`, or taken, which requires $j \ge x$ and yields `f[i-1][j-x] + 1`. The answer is `f[n][target]`, reported as -1 when it is not positive (an unreachable entry is negative infinity, and sum 0 is the only reachable entry with length 0, while `target >= 1`).

```text
f[0][0] = 0, all other f[0][j] = -infinity
for i from 1 to n:
    x = nums[i-1]
    for j from 0 to target:
        f[i][j] = f[i-1][j]
        if j >= x:
            f[i][j] = max(f[i][j], f[i-1][j-x] + 1)
return -1 if f[n][target] <= 0 else f[n][target]
```

The invariant is that row $i$ is exact for every sum $j$: any subsequence of the first $i$ elements either omits element $i$ - covered by the copy from row $i-1$ - or includes it, in which case the rest is a subsequence of the first $i-1$ elements summing to $j-x$, and taking the best such rest plus one is optimal. Induction on $i$ establishes the table, and the final cell is exactly the requested length.

Only the previous row is ever read, so the table could be collapsed to a single array scanned backwards - the reference keeps the full table for clarity.

## Complexity

- **Time:** `O(n * target)` - every item visits every sum at most once.
- **Space:** `O(n * target)` - the full table (reducible to `O(target)`).

## Edge cases

- No subsequence sums to `target` (for example `[1,1,5,4,5]` with target 3): the cell stays negative and -1 is returned.
- A single element equal to `target`: length 1.
- Duplicate values: each copy is a separate item, and the 0/1 transition allows either or both.
- Elements larger than `target` can only be skipped.
- All values are positive, so sums never decrease and no subsequence can exceed `target` and come back; the table only needs columns up to `target`.
