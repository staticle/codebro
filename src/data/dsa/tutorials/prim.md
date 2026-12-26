# Prim minimum spanning tree

**Prim's algorithm** grows a single tree: start from one vertex and repeatedly add the
cheapest edge that leaves the current tree (the cheapest *cut* edge). Every accepted
edge joins exactly one new vertex, so the result is a minimum spanning tree.

The demos run on the fixed weighted graph on A–F (A-B 4, B-C 3, A-D 7, D-E 2, B-E 8,
C-F 12, E-F 5).

## Controls

- **Values** — `Prim from index 0` reads a vertex index (0 = A … 5 = F) and grows the
  cut-edge tree from there.

## Operations

- **Grow from A** — picks A-B (4), B-C (3), A-D (7), D-E (2), E-F (5); MST weight 21.
- **Grow from D** — the same cut-edge routine from another seed picks D-E, E-F, A-D,
  A-B, B-C: the same tree, because the MST of a connected graph is unique when all
  weights differ.
- **from-index** — type a vertex index (0 = A … 5 = F) to grow the cut-edge tree
  from a custom seed.

```text
tree {A}:        cut {A-B:4, A-D:7}      -> add A-B
tree {A,B}:      cut {B-C:3, A-D:7, B-E:8} -> add B-C
tree {A,B,C}:    cut {A-D:7, B-E:8, C-F:12} -> add A-D
tree {A,B,C,D}:  cut {B-E:8, C-F:12, D-E:2} -> add D-E
tree {A,B,C,D,E}: cut {C-F:12, E-F:5}   -> add E-F   (weight 21)
```

## Complexity

| operation | cost |
| --- | --- |
| run (binary heap) | O(E log V) |
| run (dense scan) | O(V²) |

## Applications

Network and cluster design, approximating the travelling salesman metric closure, and
image segmentation. Kruskal is the edge-driven alternative.