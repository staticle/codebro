`arr` gives the leaf values of a full binary tree in in-order, and every internal node is worth the product of the largest leaf in its left subtree and the largest leaf in its right subtree. We must choose the tree shape that minimizes the sum over internal nodes. `arr.length` is at most 40, which rules out enumerating tree shapes - there are Catalan-many - but leaves plenty of room for an interval dynamic program.

## The key observation

Any subtree covers a contiguous slice `arr[i..j]`, because the leaves are in order. Its root splits at some `k`, making `arr[i..k]` and `arr[k+1..j]` the two child subtrees, and the root's value is `max(i..k) * max(k+1..j)`. The maximum leaf of a slice does not depend on the tree shape at all, so each interval only needs two numbers: the best internal sum and its maximum leaf.

## Approach

- `dfs(i, j)` returns `(best, mx)`: the minimum internal-node sum for `arr[i..j]` and the maximum leaf in it.
- Base case `i == j`: a single leaf has no internal nodes, so return `(0, arr[i])`.
- For every split `k` from `i` to `j - 1`, solve `(s1, mx1) = dfs(i, k)` and `(s2, mx2) = dfs(k + 1, j)` and form the candidate `s1 + s2 + mx1 * mx2`.
- Keep the smallest candidate. The interval maximum is `max(mx1, mx2)`, which is just `max(arr[i..j])` no matter which split produced the best sum.
- Memoize by `(i, j)` and return `dfs(0, n - 1).best`.

```text
dfs(i, j):
    if i == j: return (0, arr[i])
    best = infinity
    mx = -1
    for k in i .. j-1:
        (s1, mx1) = dfs(i, k)
        (s2, mx2) = dfs(k + 1, j)
        best = min(best, s1 + s2 + mx1 * mx2)
        mx = max(mx, mx1, mx2)
    return (best, mx)

return dfs(0, len(arr) - 1).best
```

Every full binary tree over `arr[i..j]` has a root split at some `k`, and its two subtrees are full binary trees over `arr[i..k]` and `arr[k+1..j]`. By induction `dfs` returns the optimal sum for each side, so the candidate for `k` is the best tree in that family, and the loop minimizes over all families - hence `dfs` is globally optimal. The `mx` component is the interval maximum because the maximum over the union of the two slices is the max of their maxima, with a single leaf as the base case.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` intervals, each trying `O(n)` splits.
- **Space:** `O(n^2)` for the memo, plus `O(n)` recursion depth.

## Edge cases

- `n == 2`: one split, answer `arr[0] * arr[1]`.
- All leaves equal to 1: every internal node is 1, answer `n - 1`.
- Duplicate leaf values: maxima compare by value, so no tie-breaking is needed.
- Values up to 15: `mx1 * mx2` is at most 225, and the total is guaranteed to fit 32-bit.
- The memo is keyed by interval, so each interval is solved once even though many parents reach it.
