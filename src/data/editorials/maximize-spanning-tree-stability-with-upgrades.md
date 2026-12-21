We must choose a spanning tree maximizing the minimum edge strength, where up to `k` edges may be upgraded to double their strength and mandatory edges cannot be upgraded at all, with `n` and the edge count up to `10^5`. A plain maximum-spanning-tree greedy fails: Kruskal on raw or doubled strengths does not track how the upgrade budget is spent across the tree. The reference instead binary-searches the answer and checks feasibility with union-find.

## The key observation

"Stability at least `lim`" is a threshold question, and it is monotone: if every node can be connected using only edges of effective strength `>= lim` while spending at most `k` upgrades, the same holds for any smaller `lim`. So the maximum feasible stability can be found by binary search, and each check is a greedy connectivity pass: first union all edges that already qualify, then spend upgrades on edges that would double into qualification, each upgrade consumed only when the edge actually merges two components.

## Approach

Precheck feasibility once. Union the mandatory edges; if one closes a cycle among themselves the answer is `-1`, since mandatory edges can never be dropped or upgraded. Then union every edge ignoring strength; more than one component means the graph cannot be spanned at all. The search upper bound is the minimum mandatory strength, because those edges cap the stability and are never upgraded; with no mandatory edges the reference uses a large constant. For each candidate `lim`, run the two-phase union pass described above and require a single component.

```text
uf = DSU(n)
for edge with must == 1:
    if not uf.union(u, v): return -1        # mandatory cycle
uf2 = DSU(n); union every edge ignoring strength
if uf2 has more than one component: return -1
mn = min strength among mandatory edges, else 1e6
check(lim):
    uf = DSU(n); rem = k
    for edge with s >= lim: uf.union(u, v)
    for edge with 2 * s >= lim and rem > 0:
        if uf.union(u, v): rem -= 1
    return uf has one component
binary search the largest lim in [1, mn] with check(lim) true; return it
```

Correctness: since `lim <= mn`, every mandatory edge qualifies in the first phase, so the check respects the mandatory constraint automatically. In the second phase an upgrade is only spent when the union succeeds, so budget is never wasted on an edge that would close a cycle, and any set of upgraded edges achieving the threshold can be reordered so each spends its upgrade on a merging edge. The first phase uses free qualifying edges before spending upgrades, which is optimal because qualifying edges are never worse. Monotonicity makes the binary search exact.

## Complexity

- **Time:** `O(E * alpha(n) * log(max strength))` — a linear DSU pass per binary-search step.
- **Space:** `O(n + E)`.

## Edge cases

- Mandatory edges forming a cycle: `-1`, as in the third example where all three edges are mandatory.
- Graph disconnected even with all edges available: `-1`.
- `k = 0`: the check degenerates to plain connectivity among edges with `s >= lim`.
- No mandatory edges: the upper bound is a large constant and the true cap is `2 * max strength`, which the check handles.
- Strengths are at least 1, so the answer, when it exists, is at least 1.
- An upgrade is skipped for an edge whose endpoints are already connected; `rem` is only decremented on a successful union.