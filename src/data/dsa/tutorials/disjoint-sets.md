# Disjoint-set / union-find

**Union-find** maintains a family of disjoint sets with one parent pointer per element.
`find(x)` walks parents up to the root; `union(a, b)` links one root under the other.
With path compression (repointing every visited node straight to the root) and union
by rank, both operations cost O(α(V)) amortised — the inverse Ackermann function,
slower than any logarithm for every practical input.

The demo shows six elements A–F and their parent array.

## Controls

Two radio groups change how the interactive operations behave, matching UBC's
path-compression and union-by-rank checkboxes plus its rank-type radio:

- **Union by** — *Nothing* links the second root under the first with no
  heuristic, which is how chains grow long enough to see. *Rank = estimated
  height* keeps the taller tree on top; *Rank = # of nodes* keeps the bigger
  one. Both are read off the live parent[] panel, so they stay correct no
  matter how the board got there.
- **Path compression** — *Off* leaves the walked chain intact, so the next
  `find` repeats the whole walk; *On* repoints every stop straight at the root.

## Operations

- **makeSet A..F** — every element parents itself: six singleton sets.
- **Union A-B, C-D, B-D** — root links B→A, D→C, then C→A merges the two rooted sets
  into {A, B, C, D}.
- **find(D) + compress** — walk D→C→A to the root, then repoint D straight at A so the
  next find is one hop.
- **find-value** — pick a vertex by its index (0 = A … 5 = F, default D): the demo
  reads the live parent[] panel, walks that chain to the root and compresses every
  stop onto it.
- **union-values** — pick two vertices by index (default A and E): both roots are
  resolved against the live family and linked by the chosen heuristic; a shared
  root means there is nothing to merge.

```text
union by height, merging a 1-node tree into a 3-node chain:
  plain link:  the singleton becomes the root of the whole chain
  by rank:     the chain stays on top and the singleton hangs under it
```

```text
after unions:  A→A  B→A  C→A  D→C  E→E  F→F
find(D):       D → C → A   (root found)
compress:      D→A         (chain flattened)
```

## Complexity

| operation | cost |
| --- | --- |
| find | O(α(V)) amortised |
| union | O(α(V)) amortised |

## Applications

Kruskal's MST, cycle detection in undirected graphs, dynamic connectivity and
clone/grouping problems where "same set?" queries dominate.