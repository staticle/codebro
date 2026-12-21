You are given a binary string `s` (`|s| <= 10^5`) and costs `encCost`, `flatCost` (`<= 10^5`). A segment of length `L` with `X` ones costs `flatCost` if `X = 0`, else `L * X * encCost`. An even-length segment may be split into two equal halves, paying the sum of the halves' costs. Minimize the total. The naive trap is a general interval DP over all `O(n^2)` subsegments: the split rule is far more restrictive than that.

## The key observation

A segment may only be cut at its midpoint, and only when its length is even. So every reachable partition is a dyadic refinement of the whole string: the root `[0, n)` splits into two halves, each of which splits again if its length is even, and odd-length segments are leaves. That recursion tree has `O(n)` nodes, and each node's optimal cost is just `min(keep, split into halves)`.

## Approach

1. Build a prefix sum of the number of `'1'` characters.
2. `dfs(l, r)` computes the optimal cost of segment `[l, r)`: `x = pre[r] - pre[l]` ones; the keep-cost is `(r - l) * x * encCost` if `x > 0`, else `flatCost`.
3. If `r - l` is even, also try `dfs(l, mid) + dfs(mid, r)` and take the smaller.
4. The answer is `dfs(0, n)`.

```text
minCost(s, encCost, flatCost):
    pre = prefix count of '1' in s
    dfs(l, r):
        x = pre[r] - pre[l]
        res = (r - l) * x * encCost if x > 0 else flatCost
        if (r - l) is even:
            m = (l + r) / 2
            res = min(res, dfs(l, m) + dfs(m, r))
        return res
    return dfs(0, n)
```

The invariant is that `dfs(l, r)` returns the exact minimum over every partition reachable by midpoint cuts of `[l, r)`: the keep-cost is the cost of the segment as one piece, and the only legal cut is at the midpoint, whose two halves are themselves optimal by the recursive call. Since every valid partition of the whole string refines through exactly these cuts, the root value is the global optimum. Prefix sums make each node `O(1)`, and the tree has `O(n)` nodes.

## Complexity

- **Time:** `O(n)` - `O(n)` segment-tree nodes, `O(1)` work each.
- **Space:** `O(n)` for the prefix array; recursion depth `O(log n)`.

## Edge cases

- `n` odd: the root cannot split, so the answer is the whole-string cost.
- All zeros: splitting only doubles `flatCost`, so the answer is `flatCost`.
- All ones: splitting halves the per-segment product, so the recursion keeps cutting.
- `encCost` much larger than `flatCost`: zero-filled segments prefer the flat cost.
- `n == 1`: the single segment costs `encCost` if it is `'1'`, else `flatCost`.