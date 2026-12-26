# Dijkstra shortest path

**Dijkstra's algorithm** finds shortest paths from one source to every vertex, as long
as all edge weights are non-negative. It repeatedly finalizes the unsettled vertex with
the smallest tentative distance and relaxes its outgoing edges.

The demos run on the fixed weighted graph on A–F (A-B 4, B-C 3, A-D 7, D-E 2, B-E 8,
C-F 12, E-F 5).

## Controls

- **Values** — `Dijkstra from index 0` reads a vertex index (0 = A … 5 = F) and settles
  distances from there.

## Operations

- **Run from A** — settle order A B C D E F with final distances
  A=0, B=4, C=7, D=7, E=9, F=14. Note the relaxation D→E: 7 + 2 = 9 beats the
  tentative 12 found through B.
- **Path to F** — parent pointers (F←E←D←A) traced back give the shortest path
  A→D→E→F with cost 14 = 7 + 2 + 5.
- **from-index** — type a vertex index (0 = A … 5 = F) to settle distances from a
  custom source.

```text
settle A: dist B=4, D=7
settle B: dist C=7, E=12
settle C: dist F=19
settle D: dist E=9   (improved!)
settle E: dist F=14  (improved!)
settle F: done
```

## Complexity

| operation | cost |
| --- | --- |
| run (binary heap) | O((V + E) log V) |
| run (dense scan) | O(V²) |

## Applications

GPS routing, network packet routing and any "cheapest cost" search with
non-negative weights. Negative edges need Bellman-Ford instead.