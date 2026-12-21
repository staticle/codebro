Each equation `A / B = v` constrains the ratio between two variables, and chains force ratios indirectly: `a/b = 2` and `b/c = 3` force `a/c = 6`, so a later `a/c = 5` is a contradiction. Checking reachability and multiplying ratios along paths per query is slow and awkward once components merge; the reference maintains the forced ratios incrementally with a weighted union-find. Comparisons use the required tolerance of $10^{-5}$.

## Approach

Map every distinct variable name to an integer. The DSU stores a parent `p[x]` and a weight `w[x]` with the invariant `value(p[x]) = value(x) * w[x]`, i.e. `w[x]` is the ratio from `x` up to its parent. `find(x)` compresses the path and multiplies the weights on the way, so afterwards `p[x]` is the root and `w[x] = value(root) / value(x)`.

For an equation `a / b = v` with roots `pa = find(a)`, `pb = find(b)`:

- If `pa != pb`, merge them by setting `p[pb] = pa`. The equation must hold, and solving `(pa / w[a]) / (pb / w[b]) = v` gives `pa / pb = v * w[a] / w[b]`, so `w[pb] = v * w[a] / w[b]`.
- If `pa == pb`, the component already fixes `a / b = w[b] / w[a]`; if `|v * w[a] - w[b]| >= 1e-5`, no assignment can satisfy all equations, so return `true`.

```text
p[x] = x, w[x] = 1.0 for every variable x

find(x):
    if p[x] != x:
        root = find(p[x])
        w[x] *= w[p[x]]
        p[x] = root
    return p[x]

for (a, b), v in zip(equations, values):
    pa = find(a), pb = find(b)
    if pa != pb:
        p[pb] = pa
        w[pb] = v * w[a] / w[b]
    else if abs(v * w[a] - w[b]) >= 1e-5:
        return true
return false
```

Invariant: `value(p[x]) = value(x) * w[x]` for every node, under the assignment `value(x) = value(root) / w[x]` within each component, and every equation processed so far is satisfied by it. The merge sets exactly the weight that makes the new equation hold, so the invariant persists. When a same-root equation disagrees with the forced ratio, no assignment can satisfy the equations - the component's ratios are already determined up to a single free scale - so reporting a contradiction is correct. If the scan finishes without one, the DSU assignment itself satisfies every equation, proving consistency.

## Complexity

- **Time:** $O((N + E) \log N)$ worst case with path compression ($N$ variables, $E$ equations), near-linear in practice - $O((N+E)\,\alpha(N))$ once union by rank is added.
- **Space:** $O(N)$ for parents, weights and the name map.

## Edge cases

- `a / a = 1`: consistent; `a / a = 2`: contradiction, caught by the same-root check.
- Repeated equations with different values: the second contradicts the first.
- Disconnected components: independent scales, so they can never contradict each other.
- Chained consistency: `a/b = 2`, `b/c = 3`, `a/c = 6` returns false.
- Differences below $10^{-5}$ are accepted as equal; at or above it, they are flagged.
- The check compares `|v * w[a] - w[b]|`, the ratio error scaled by `|w[a]|`; the problem promises no precision-targeting cases.
