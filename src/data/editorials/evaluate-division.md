Each equation `a / b = v` is a directed relation between two variables: chaining equations gives ratios along a path, and a query asks for the ratio between two variables if such a path exists. The naive trap is running a separate DFS per query - correct, but it re-walks the same component every time. Union-find with multiplicative weights answers each query in near-constant time and also detects disconnected variables in a single comparison.

## Approach

1. Make each variable a DSU node with `parent[x]` and `weight[x]`, where `weight[x] = value(x) / value(parent[x])` and a root is worth 1.
2. `find(x)` compresses the path: recursively find the root, then multiply `weight[x]` by the old parent's weight so it again means `x / root`. Return the root.
3. For each equation `a / b = v`: find the roots `ra`, `rb`. If they differ, attach `ra` under `rb` and set `weight[ra] = weight[b] * v / weight[a]`, which makes the merged component consistent with `a / b = v`.
4. For each query `c / d`: if either variable is unseen or the roots differ, answer `-1.0`; otherwise answer `weight[c] / weight[d]`.

```text
find(x):
    if parent[x] != x:
        old = parent[x]
        parent[x] = find(parent[x])
        weight[x] *= weight[old]
    return parent[x]

for (a, b), v in zip(equations, values):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[ra] = rb
        weight[ra] = weight[b] * v / weight[a]

for c, d in queries:
    if c unseen or d unseen or find(c) != find(d): answer -1.0
    else: answer weight[c] / weight[d]
```

After every `find`, `weight[x]` equals `value(x) / value(root(x))`. Initially that is 1. On a union we need `weight[ra] = value(ra) / value(rb)`; from `value(a) / value(b) = v`, `weight[a] = a / ra` and `weight[b] = b / rb`, so `ra / rb = (weight[b] * v) / weight[a]`, exactly what is stored. All equations in the merged component then hold by transitivity along the tree. For a query, a shared root gives `c / d = (weight[c] * root) / (weight[d] * root) = weight[c] / weight[d]`; different roots mean no chain of equations connects the variables, so the ratio is undetermined. The input guarantees consistency, so no contradictory equation is ever merged.

## Complexity

- **Time:** `O((E + Q) log V)` amortized with path compression - each `find` walks a compressed path. Adding union by rank would improve it to `O((E + Q) α(V))`.
- **Space:** `O(V)` for the parent, weight and membership maps.

## Edge cases

- `a / a` for a known `a` returns `1.0`.
- `x / x` for an unseen `x` returns `-1.0`.
- A reversed query returns the reciprocal.
- Values may be smaller than 1 (e.g. `0.5`).
- Variables in different components, or appearing only in queries, yield `-1.0`.
