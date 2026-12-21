For each node of a DAG, list every node that can reach it, sorted ascending. With $n \le 1000$ and at most 2000 edges, the output itself can be quadratic, so a per-source traversal is affordable. The naive traps are listing only direct parents, or trying to collect ancestors in one topological pass without merging sets - reachability is transitive and needs the full set.

## The key observation

$u$ is an ancestor of $v$ exactly when $v$ is reachable from $u$. A BFS from every node $s$ visits exactly the descendants of $s$, so appending $s$ to the answer of each newly visited node fills in all ancestors. Processing sources in increasing order makes every list automatically sorted, with no explicit sort.

## Approach

Build an adjacency list, then for each source $s$ run a BFS with a visited set. When an edge $u \to v$ first reaches $v$, append $s$ to `ans[v]` and enqueue $v$. The visited set is essential: a node may be reachable by many paths, and each ancestor should be recorded once. The DAG guarantee means no node reaches itself, but seeding the set with $s$ guards that anyway.

```text
g = adjacency list from edges
ans = [empty list for each node]
for s in 0..n-1:
    q = [s]
    seen = {s}
    while q:
        u = pop q
        for v in g[u]:
            if v not in seen:
                seen.add(v)
                ans[v].append(s)
                q.push(v)
return ans
```

Invariant: during the BFS from $s$, `seen` contains exactly the nodes reachable from $s$ discovered so far, and `ans[v]` contains $s$ if and only if $v$ is in `seen`. BFS explores every outgoing edge of a discovered node, so at the end `seen` is precisely the reachable set. Since $s$ ranges over all nodes, `ans[v]` ends up as the set of all nodes reaching $v$; the increasing source order makes it sorted, and the visited check makes it duplicate-free.

## Complexity

- **Time:** $O(n(n+m))$ - one $O(n+m)$ traversal per source; with these limits that is a few million steps.
- **Space:** $O(n+m)$ per traversal, plus $O(n^2)$ for the answers.

## Edge cases

- No edges: every answer list is empty.
- `n = 1`: one empty list.
- A long chain $0 \to 1 \to \dots \to n-1$: node $k$ gets $k$ ancestors, the worst case for output size.
- Multiple paths to the same node: the visited set records each ancestor once.
- Nodes with in-degree zero: their lists stay empty.
- Cross edges between branches: they are followed transitively, unlike parent-only collection.
