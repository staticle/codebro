# Depth-first search

**DFS** commits to one branch and dives to its deepest point before backtracking.
Recursion (shown as an explicit stack in the demos) does the bookkeeping: a vertex is
visited when its call begins and the call returns only when every neighbour has been
handled.

The demos run on the fixed weighted graph on A–F (A-B 4, B-C 3, A-D 7, D-E 2, B-E 8,
C-F 12, E-F 5).

## Controls

- **Values** — `DFS from index 0` reads a vertex index (0 = A … 5 = F) and dives from there.

## Operations

- **DFS from A** — visit order A B C F E D: from C the only unvisited neighbour is F,
  and F reaches E before the search backtracks to D.
- **DFS from D** — the same routine from a new source: order D A B C F E.
- **from-index** — type a vertex index (0 = A … 5 = F) to dive from a custom start
  vertex.

```text
dfs(A): visit A
        dfs(B): visit B
                dfs(C): visit C
                        dfs(F): visit F
                                dfs(E): visit E
                                        dfs(D): visit D  (dead end, pop)
        ...calls unwind: post-order F E D C B A
```

## Complexity

| operation | cost |
| --- | --- |
| traverse | O(V + E) |
| space | O(V) |

## Applications

Cycle detection, topological sorting, connected components, bridge and articulation
point finding, and backtracking solvers.