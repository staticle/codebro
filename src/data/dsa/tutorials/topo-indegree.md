# Topological sort via in-degree (Kahn)

**Kahn's algorithm** is the iterative alternative to DFS topological sorting: count
each vertex's in-degree, queue every vertex with in-degree 0 (no prerequisites), then
repeatedly emit a queued vertex and decrement its neighbours. A neighbour reaching 0
joins the queue. If the queue empties before all vertices are emitted, the leftovers
lie on a cycle.

The demos run on the fixed DAG on A–F with edges A→B, A→C, B→C, C→D, D→E, B→E, E→F.

## Operations

- **Count in-degrees** — walking the edges gives A:0 B:1 C:2 D:1 E:2 F:1; only A can
  go first.
- **Drain the queue** — emit A (B→0, C→1), B (C→0, E→1), C (D→0), D (E→0), E (F→0),
  F: emitted order A B C D E F, all six vertices, so the DAG is acyclic.

```text
in-degrees: A:0 B:1 C:2 D:1 E:2 F:1
queue [A] -> emit A, B:0 C:1
queue [B] -> emit B, C:0 E:1
queue [C] -> emit C, D:0
queue [D] -> emit D, E:0
queue [E] -> emit E, F:0
queue [F] -> emit F
```

## Complexity

| operation | cost |
| --- | --- |
| run | O(V + E) |
| space | O(V) |

## Applications

Course scheduling, build order and any pipeline where tasks unlock as their
prerequisites complete — the queue naturally exposes the "ready" set at all times.