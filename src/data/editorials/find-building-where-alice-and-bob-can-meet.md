Buildings are arranged left to right; from building `i` a person may move to any `j > i` with `heights[j] > heights[i]`. For each query `[a, b]`, find the leftmost building where Alice (at `a`) and Bob (at `b`) can meet, or `-1`. Both can only move right, so a meeting point can never lie left of both. With up to 5 * 10^4 buildings and queries, a per-query scan is `O(nq)` - the trap - and a BFS per query is worse. The useful structure is that queries can be answered offline by right endpoint.

## The key observation

Normalize `l = min(a, b)`, `r = max(a, b)`. If `l == r`, the answer is `r`. If `heights[l] < heights[r]`, Alice moves straight to `r` and the answer is again `r`. Otherwise any meeting building `k` must be to the right of `r` and taller than both starting buildings; since `heights[r] <= heights[l]`, "taller than `heights[l]`" already implies "taller than `heights[r]`". So the query reduces to: the smallest index `k > r` with `heights[k] > heights[l]`.

## Approach

Sort queries by `r` descending and sweep a pointer `j` from `n-1` downward, inserting building `j` into a Fenwick tree whenever `j > r`. The tree is keyed by height rank (counted from the tallest) and stores the minimum index inserted at each rank; a prefix minimum query then returns the smallest index whose height is strictly greater than a threshold.

```text
for each query: (l, r) = (min(a,b), max(a,b))
s = sorted unique heights
idx = query indices sorted by r descending
tree = Fenwick tree (prefix minimum, initialized to infinity)
j = n-1
for i in idx:
    while j > r:
        k = n - lower_bound(s, heights[j]) + 1
        tree.update(k, j)
        j -= 1
    if l == r or heights[l] < heights[r]:
        ans[i] = r
    else:
        k = n - lower_bound(s, heights[l])
        ans[i] = tree.query(k)
return ans
```

The `+1` on update and the missing `+1` on query make the prefix exactly the set of heights strictly greater than `heights[l]`, so equal heights are excluded - as required, since movement needs a strictly taller building. Processing queries by decreasing `r` means the tree always contains precisely the indices greater than the current `r`, and a prefix-minimum Fenwick query returns the leftmost of them that qualifies.

Every meeting point `k` satisfies `k >= r`; the case `k == r` is handled directly, and for `k > r` both Alice and Bob can reach it exactly when `heights[k] > heights[l]` (which implies `heights[k] > heights[r]`). So the queried minimum is the leftmost possible meeting building, and `-1` from the tree means none exists.

## Complexity

- **Time:** `O((n + q) log n)` - sorting the queries, one sweep insertion per building, one Fenwick query per query.
- **Space:** `O(n + q)` for the tree, compressed heights, and answer array.

## Edge cases

- `a == b`: answered as `r` immediately.
- Alice's building shorter than Bob's: Bob's building is the answer.
- Both already at the tallest building and distinct: no taller building exists, `-1`.
- Repeated heights: strict inequality excludes them, and the rank offset handles ties.
- Decreasing heights with distinct starts: `-1`.
- Query order is normalized, so `[5, 2]` behaves like `[2, 5]`.
