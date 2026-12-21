In a star graph every edge touches the center, so the center is the single node that appears in all `n - 1` edges. Counting degrees would find it in `O(n)`, but that is more work than the problem needs: the answer is already determined by the first two edges, because any two edges of a star must share exactly the center.

## The key observation

Edge 0 connects the center to some leaf `x`, and edge 1 connects the center to some leaf `y` with `x != y` (valid stars with `n >= 3` have distinct leaves). Therefore the center is the one endpoint of edge 0 that also appears in edge 1; the other endpoint of edge 0 is a leaf and cannot appear in edge 1.

## Approach

- Read the endpoints of the first edge as `a, b`.
- Read the endpoints of the second edge as `c, d`.
- Return `a` if `a == c` or `a == d`, otherwise return `b`.

```text
a, b = edges[0]
c, d = edges[1]
if a == c or a == d:
    return a
return b
```

The reasoning above establishes the invariant directly: in a valid star graph, every edge is incident to the center, so the first two edges are `{center, x}` and `{center, y}`. If `a` appears in the second edge it must be the center, since a leaf has degree one and only its own edge contains it. If `a` does not appear, then `a` is the leaf `x` and the other endpoint `b` of the first edge must be the center. No other case exists, so the two-line test is exhaustive. The Python reference expresses the same test as a membership check, `edges[0][0] if edges[0][0] in edges[1] else edges[0][1]`.

## Complexity

- **Time:** `O(1)` - only four array entries are examined.
- **Space:** `O(1)` - no auxiliary structure.

## Edge cases

- The center is the second endpoint of the first edge: the `else` branch returns it.
- The center is the first endpoint of the first edge: the membership test returns it.
- The edges can be listed in any order - the argument only uses that both contain the center.
- `n = 3`: two edges, both containing the center, still handled.
- Endpoints are labeled from `1` to `n`, but the logic never uses the labels' magnitude, only equality.
- The graph is guaranteed to be a valid star, so no validation of the input is needed.
