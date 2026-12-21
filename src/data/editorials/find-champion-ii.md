`n` teams form a DAG: a directed edge `u -> v` means team `u` is stronger than team `v`. Return the unique team that no other team is stronger than, or `-1` if there is no unique champion. Here $n \le 100$, so the naive trap is computing transitive reachability for every node - but in a DAG the answer is already visible in the edge list.

## The key observation

Team `a` has a stronger team iff some edge enters `a` directly, or some team reaches `a` through a path; but a path into `a` ends with an edge into `a`, so both say the same thing: `a` has an incoming edge. Hence the champion is exactly a node with in-degree 0, a source. A DAG always has at least one source, but a unique champion exists only when there is exactly one source; with two or more, no source is stronger than another, so no unique champion exists.

## Approach

Count in-degrees from the edge list, then count the nodes with in-degree 0. If exactly one, return it; otherwise return `-1`. No graph traversal is needed.

```text
findChampion(n, edges):
    indeg = [0] * n
    for (u, v) in edges:
        indeg[v] += 1
    zeros = [i for i in 0..n-1 where indeg[i] == 0]
    return zeros[0] if length(zeros) == 1 else -1
```

The correctness argument is a chain of equivalences: `i` is champion iff no team is stronger than `i` iff no edge enters `i` iff `indeg[i] = 0`. The problem asks for the champion only when it is unique, which is exactly the case of a single zero in-degree node. Since the input is a DAG, at least one such node exists, so `-1` is returned only for the multiple-source case.

## Complexity

- **Time:** $O(n + m)$ - one pass over the edges and one over the nodes.
- **Space:** $O(n)$ for the in-degree array.

## Edge cases

- `n = 1`, no edges: the single node is champion.
- A chain `0 -> 1 -> 2 ...`: team 0 is champion.
- Two sources: `-1`, even though both are locally unbeaten.
- Isolated nodes: each isolated team is a source.
- `m = 0` with `n > 1`: `-1`.
