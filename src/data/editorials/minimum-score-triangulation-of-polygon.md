Triangulate a convex polygon into $n-2$ triangles and minimize the sum of each triangle's vertex-value product. With $n \le 50$ there are exponentially many triangulations (a Catalan number), so enumerating them is hopeless, and greedily taking the cheapest available triangle is wrong: a locally cheap triangle changes which polygon is left for the rest.

## The key observation

Fix a subpolygon with vertices $i, i+1, \ldots, j$. The edge $(i,j)$ is on its boundary, and in any triangulation exactly one triangle uses that edge, say $(i,k,j)$ with $i < k < j$. That triangle splits the subpolygon into two smaller ones, $i..k$ and $k..j$, which can be triangulated independently. The best score for $i..j$ is therefore built from the best scores of smaller intervals.

## Approach

- `score(i, j)`: if `j == i + 1` the region is just an edge, so the score is 0.
- Try every `k` strictly between `i` and `j`: the candidate is `score(i,k) + score(k,j) + values[i] * values[k] * values[j]`.
- Keep the minimum and memoize it on `(i, j)`.
- Return `score(0, n-1)`; the edge from `n-1` back to `0` closes the polygon.

```text
memo = {}
score(i, j):
    if j == i + 1: return 0
    if (i, j) in memo: return memo[i, j]
    best = infinity
    for k in i + 1 .. j - 1:
        best = min(best, score(i, k) + score(k, j) + values[i] * values[k] * values[j])
    memo[i, j] = best
    return best
return score(0, n - 1)
```

Proceed by induction on the number of vertices in the subpolygon. For an edge (`j == i + 1`) there is nothing to triangulate and 0 is correct. For `j - i >= 2`, take any triangulation: the boundary edge `(i,j)` belongs to exactly one triangle `(i,k,j)`, and removing it leaves a triangulation of `i..k` and one of `k..j`. The triangulation's score is the sum of the two pieces' scores plus the triangle's product, so it is at least the candidate for that `k`, and the minimum over all `k` is no worse than any triangulation. Conversely, every `k` combines real triangulations of the two subpolygons with the triangle, producing a valid triangulation, so no candidate is an underestimate. The recurrence therefore equals the optimum.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` intervals, each trying `O(n)` split points.
- **Space:** `O(n^2)` for the memo, plus `O(n)` recursion depth.

## Edge cases

- `n = 3`: the only `k` is 1 and the answer is the single product.
- `n = 4`: the recurrence compares the two possible diagonals.
- All values equal to 1: every triangulation scores `n - 2`.
- Repeated vertex values: irrelevant, since the memo is keyed by indices, not values.
- Maximum size `n = 50`: products reach $100^3 = 10^6$ and at most 48 triangles are summed, so the result fits comfortably in 32 bits.
- Without memoization the same interval is recomputed exponentially often; the memo is what makes it polynomial.
