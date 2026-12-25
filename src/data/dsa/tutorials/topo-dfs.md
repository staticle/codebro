# Topological sort via DFS

**Topological order** linearises a directed acyclic graph (DAG) so every edge points
forward. The DFS variant finishes nodes in *post-order* — a node finishes only after
everything downstream of it — and the topological order is simply the reverse of that
finish order.

The demos run on the fixed DAG on A–F with edges A→B, A→C, B→C, C→D, D→E, B→E, E→F.

## Operations

- **DFS post-order** — descend A B C D E F, then unwind; post-order F E D C B A.
- **Reverse post-order** — reversing gives A B C D E F, a valid topological order:
  every edge (A→B, B→C, C→D, D→E, E→F, …) points from left to right.

```text
enter A  stack [A]
enter B  stack [A B]
enter C  stack [A B C]
enter D  stack [A B C D]
enter E  stack [A B C D E]
enter F  stack [A B C D E F]  (no out-edges)
unwind   post-order: F E D C B A
reverse  topological: A B C D E F
```

## Complexity

| operation | cost |
| --- | --- |
| run | O(V + E) |
| space | O(V) |

## Applications

Build systems (compile order), task scheduling with prerequisites and resolving
dependency graphs. A cycle makes any topological order impossible.