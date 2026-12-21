For every server `c`, count pairs of other servers `(a, b)` that are both at a distance from `c` divisible by `signalSpeed`, with the two paths from `c` sharing no edge. The tree has at most 1000 vertices, so the trap is per-pair checking with path queries - cubic or worse - instead of realizing that "paths share no edge" simply means "different branches at `c`".

## The key observation

Root the tree at `c`: the path from `c` to any server starts with exactly one neighbor branch. Two paths share no edge iff they start with different branches (if they share the first edge they share an edge; if they differ in the first edge, in a tree they are disjoint). So for each `c`, count eligible servers per branch, and every cross-branch pair is connectable. If branches have counts `t1, t2, ..., tk`, the number of pairs is `t1*t2 + (t1+t2)*t3 + ...`, i.e. the sum of `t_i` times the running prefix before it.

## Approach

- Build an adjacency list of `(neighbor, weight)`.
- For each center `a`, start a running total `s = 0`.
- For each neighbor branch `(b, w)`, run a DFS from `b` avoiding `a`, carrying the distance; count nodes whose distance is divisible by `signalSpeed`.
- Accumulate `ans[a] += s * t`, then `s += t`.

```text
dfs(a, parent, dist):
    cnt = 1 if dist % signalSpeed == 0 else 0
    for (b, w) in g[a]:
        if b != parent:
            cnt += dfs(b, a, dist + w)
    return cnt

for a in 0..n-1:
    s = 0
    for (b, w) in g[a]:
        t = dfs(b, a, w)
        ans[a] += s * t
        s += t
```

The DFS visits each server in one branch exactly once, so `t` is the exact number of eligible partners there - distance accumulates along the unique tree path, so divisibility is tested against the true distance from `c`. The product `s * t` counts each unordered pair with one endpoint in the new branch and one in an earlier branch exactly once, which is precisely the connectable pairs through `c`; the ordering `a < b` is automatic because each pair is counted once, and pairs involving `c` are impossible since branches exclude it.

## Complexity

- **Time:** `O(n^2)` - for each of `n` centers, the DFS over all branches visits each of the other `n - 1` vertices once.
- **Space:** `O(n)` for the adjacency list and the recursion depth.

## Edge cases

- A path graph: each center has two branches, so `count[c] = left * right`.
- `signalSpeed` larger than every distance from a center: that center's count is 0, since all distances are positive and smaller than the divisor.
- A leaf center: one branch, `s` starts at 0, count is 0.
- Weights not multiples of `signalSpeed`: those nodes are simply not counted.
- Distances up to `(n-1) * 10^6 = 10^9`: use a wide enough integer type.
- Counts up to about `n^2 / 2 = 5 * 10^5`: they fit in 32 bits.
- A star centered at `c`: the count is the sum of pairwise products among the leaves' counts.
