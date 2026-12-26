# Connected components

A **connected component** is a maximal set of vertices reachable from each other. In
an undirected graph, flood-filling from any unvisited vertex labels exactly one
component; restarting from the next unvisited vertex labels the next, and the number
of sweeps equals the number of components.

The demo graph has six vertices and four edges (A-B 4, B-C 3, A-D 7, E-F 5) split into
two clusters: {A, B, C, D} and {E, F}.

## Operations

- **Sweep from A** — BFS reaches A B D C and stops: component 1 = {A, B, C, D}.
- **Sweep from E** — BFS reaches E F: component 2 = {E, F}.
- **Colour components** — one colour per sweep; two sweeps, two components.

Both sweeps stamp every vertex like UBC does: `d` when it is enqueued
(discovery), `f` when it is dequeued (finish). Each dequeue caption carries
the pair, and the component line lists all of them, e.g. `A d1 f2, B d3 f5…`.

```text
sweep 1: queue [A] -> A B D C   component 1 = {A,B,C,D}
sweep 2: queue [E] -> E F       component 2 = {E,F}
count: 2 sweeps = 2 components
```

## Complexity

| operation | cost |
| --- | --- |
| sweep | O(V + E) |
| space | O(V) |

## Applications

Island counting, labelling clusters in social or dependency graphs and partitioning a
graph before running per-component algorithms. Union-find is the dynamic alternative.