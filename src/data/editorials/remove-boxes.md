We are given up to 100 boxes, each with a color, and may repeatedly remove a contiguous block of equal-colored boxes, scoring $k^2$ for a block of $k$. The goal is the maximum total score. The quadratic reward is the whole difficulty: it pays to merge same-colored boxes that were separated by boxes removed earlier. The naive traps are greedy removal of the largest block, and the obvious interval DP `dp[i][j]` - it fails because the value of removing `boxes[j]` depends on how many same-colored boxes are attached to its right at that moment, which the interval alone does not record.

## Approach

Memoize on three parameters: `dfs(i, j, k)` is the best score obtainable from `boxes[i..j]` when `k` boxes equal to `boxes[j]` are already attached immediately to its right. First fold equal neighbors at the right end - while `boxes[j] == boxes[j-1]`, decrement `j` and increment `k` - since adjacent equal boxes always leave together.

Then consider the group containing `boxes[j]` at the moment it is finally removed. Either nothing to its left joins it: remove it now for `(k + 1)^2` plus the best score of the remainder, `dfs(i, j - 1, 0) + (k + 1) * (k + 1)`. Or some `h` with `boxes[h] == boxes[j]` joins it: everything in `boxes[h+1..j-1]` must be removed first, then the group at `h` merges with the trailing group, giving `dfs(h + 1, j - 1, 0) + dfs(i, h, k + 1)`. Take the maximum over all such `h`.

```text
dfs(i, j, k):
    if i > j: return 0
    while i < j and boxes[j] == boxes[j - 1]:
        j = j - 1
        k = k + 1
    ans = dfs(i, j - 1, 0) + (k + 1) * (k + 1)
    for h in i .. j - 1:
        if boxes[h] == boxes[j]:
            ans = max(ans, dfs(h + 1, j - 1, 0) + dfs(i, h, k + 1))
    return ans
```

This is correct by case analysis on the final removal of the group containing `boxes[j]`. If no box to the left merges into it, the first term is exact, because the rest of `boxes[i..j-1]` is independent. Otherwise let `h` be the nearest merged box to the left: boxes strictly between `h` and `j` have all been removed beforehand, and the remaining problem is exactly the two independent subproblems in the second term. Conversely each term describes a legal sequence, so the maximum over all cases is optimal. Folding adjacent equal boxes is safe because splitting an adjacent run into separate removals gives $k_1^2 + k_2^2 \le (k_1 + k_2)^2$, and merging can only help.

## Complexity

- **Time:** `O(n^4)` in the worst case - `O(n^3)` states `(i, j, k)` and an `O(n)` loop over `h` each; memoization keeps it far smaller in practice.
- **Space:** `O(n^3)` for the cache, plus the recursion depth `O(n)`.

## Edge cases

- One box: returns 1.
- All boxes equal: one group, returns $n^2$.
- Alternating colors: few merges, each group removed alone.
- Large `k`: the state records it, so a long merged run scores its full square.
- Interleaved duplicates: the `h` loop is what recovers the gain from merging across a removed gap.
