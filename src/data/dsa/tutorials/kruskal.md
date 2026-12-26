# Kruskal minimum spanning tree

**Kruskal's algorithm** is edge-driven: sort every edge cheapest-first, then scan the
list accepting an edge whenever it joins two different components. An edge whose ends
already share a component would close a cycle and is rejected. Union-find with path
compression tracks the components.

The demos run on the fixed weighted graph on A–F (A-B 4, B-C 3, A-D 7, D-E 2, B-E 8,
C-F 12, E-F 5).

## Operations

- **Sort edges** — the one-time ordering D-E 2, B-C 3, A-B 4, E-F 5, A-D 7, B-E 8,
  C-F 12.
- **Scan and merge** — accepts D-E, B-C, A-B, E-F, A-D (weight 2 + 3 + 4 + 5 + 7 =
  21, five edges for six vertices); B-E and C-F are rejected as cycle closers.
  Alongside the edge chips, a disjoint-sets column mirrors UBC's membership
  panel: each cell shows a vertex's current set representative (`x→x` means x
  roots its own set) and the endpoints of the edge under scan are highlighted.

```text
D-E 2  accept  {D,E}
B-C 3  accept  {B,C}
A-B 4  accept  {A,B,C}
E-F 5  accept  {D,E,F}
A-D 7  accept  {A,B,C,D,E,F}  -> MST complete
B-E 8  reject  (same component)
C-F 12 reject  (same component)
```

## Complexity

| operation | cost |
| --- | --- |
| sort edges | O(E log E) |
| merge passes | O(E α(V)) |

## Applications

Building cheap networks over known costs, offline clustering and any setting where
edges arrive pre-sorted or union-find is already in use.