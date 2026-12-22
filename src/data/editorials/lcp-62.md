The express lines form a directed graph where `path[i] = [a, b]` is a one-way line `a -> b`. A traffic hub is a place that every other place reaches directly and that has no outgoing line of its own. A naive scan that only maximizes indegree can pick a node that still has an outgoing line, and parallel entries of the same line inflate a raw indegree above `|V| - 1`. Both traps disappear if duplicate edges are collapsed and both degrees are checked.

## Approach

- Deduplicate edges with a set of `(a, b)` pairs.
- Collect every endpoint into a vertex set `V`.
- Count distinct indegree and outdegree per vertex.
- Return the vertex `v` with `indegree[v] == |V| - 1` and `outdegree[v] == 0`, or `-1`.

```text
seen = {}
indeg = outdeg = {}
vertices = {}
for [a, b] in path:
    if (a, b) in seen: continue
    seen.add((a, b))
    vertices.add(a); vertices.add(b)
    outdeg[a] += 1
    indeg[b] += 1
for v in vertices:
    if indeg[v] == len(vertices) - 1 and outdeg[v] == 0:
        return v
return -1
```

The candidate test is exactly the definition: self-loops are impossible (`path[i][0] != path[i][1]`), so `indegree[v] == |V| - 1` means one distinct incoming line from each of the other places, and `outdegree[v] == 0` means no line leaves. There is at most one hub: if `u` and `v` both qualified, `u` would need an outgoing line to `v`, contradicting `u`'s zero outdegree. So returning the first match is safe, and `-1` is correct when no vertex qualifies.

## Complexity

- **Time:** `O(E + V)` - one pass over the lines plus one over the vertices.
- **Space:** `O(E + V)` for the deduplication set and the counters.

## Edge cases

- A single line `[0, 1]`: vertex `1` is the hub.
- Duplicate lines such as `[[0,1],[0,1]]`: deduplication keeps indegree at `1`.
- A directed cycle: every vertex has an outgoing line, answer `-1`.
- Two vertices pointing at each other: answer `-1`.
- A vertex with maximum indegree but one outgoing line is not a hub.
- A vertex that appears only as a target still needs zero outdegree to qualify.
