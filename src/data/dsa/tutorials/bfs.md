# Breadth-first search

**BFS** explores a graph level by level: a FIFO queue holds discovered-but-unexpanded
vertices, so the neighbours of the start are all visited before the neighbours of those
neighbours. On an unweighted graph, the first time BFS reaches a vertex is along a
shortest path to it.

The demos run on a fixed weighted graph on A–F (A-B 4, B-C 3, A-D 7, D-E 2, B-E 8,
C-F 12, E-F 5); BFS itself ignores the weights.

## Controls

- **Values** — `BFS from index 0` reads a vertex index (0 = A … 5 = F) and runs the same
  queue sweep from there.

## Operations

- **BFS from A** — enqueue the source, then dequeue and expand one vertex per step,
  enqueueing its unvisited neighbours. Visit order: A B D C E F.
- **BFS tree edges** — every first discovery records a parent edge; the five parent
  links form the BFS tree.
- **from-index** — type a vertex index (0 = A … 5 = F) to run the same queue sweep
  from a custom start vertex.

```text
queue: [A]     pop A -> push B, D    queue: [B D]
               pop B -> push C, E    queue: [D C E]
               pop D -> (all seen)   queue: [C E]
               pop C -> push F       queue: [E F]
               pop E -> (all seen)   queue: [F]
               pop F -> (all seen)   queue: []
```

## Complexity

| operation | cost |
| --- | --- |
| traverse | O(V + E) |
| space | O(V) |

## Applications

Shortest paths in unweighted graphs, flood fill, level-order traversal of trees and
the frontier ordering of web crawlers.