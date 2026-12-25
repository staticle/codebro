# Floyd-Warshall all-pairs

**Floyd-Warshall** fills one distance matrix for every pair of vertices at once. The
triple loop picks each vertex `k` as a permitted intermediate and relaxes every pair:
`d[i][j] = min(d[i][j], d[i][k] + d[k][j])`. Negative edges are fine; negative cycles
are not (a diagonal that goes negative reveals one).

The demos run on the fixed weighted graph on A–F (A-B 4, B-C 3, A-D 7, D-E 2, B-E 8,
C-F 12, E-F 5).

## Operations

- **Rounds k=A,B** — k=A opens B-D = 11; k=B fills A-C = 7, A-E = 12, C-E = 11 and
  friends.
- **Rounds k=A..E** — k=C reaches F for the first time, k=D improves A-E to 9, and
  k=E is the big round: A-F = 14, B-D = 10, B-F = 13, C-D = 13, D-F = 7.
- **Finish k=F** — nothing improves; the matrix is final.

```text
      A   B   C   D   E   F
A   [ 0   4   7   7   9  14]
B   [ 4   0   3  10   8  13]
C   [ 7   3   0  13  11  12]
D   [ 7  10  13   0   2   7]
E   [ 9   8  11   2   0   5]
F   [14  13  12   7   5   0]
```

## Complexity

| operation | cost |
| --- | --- |
| run | O(V³) |
| space | O(V²) |

## Applications

Small dense graphs where all pairs matter: transitive-closure-style reasoning,
All-pairs routing tables and computing graph diameter.