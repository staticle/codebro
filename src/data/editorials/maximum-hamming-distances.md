For each value in `nums` we need the largest Hamming distance to another element. With `m` up to 17 the universe has at most `2^17` values, but `nums` can hold that many, so pairwise comparison is `O(4^m * m)` - far too slow. The key observation is a per-bit identity: for any `x`, `y`, and `mask = 2^m - 1`, the bits where `y` differs from `x` and the bits where `y` differs from `x ^ mask` partition all `m` positions. So `d(x, y) + d(x ^ mask, y) = m`, and maximizing over `y` becomes minimizing over `y`:

`max_y d(x, y) = m - min_y d(x ^ mask, y)`.

## The key observation

The minimum distance from a vertex to a set of vertices in the hypercube is a shortest-path problem: build the graph whose vertices are all `2^m` bit patterns, with an edge between patterns that differ in one bit, and run multi-source BFS seeded with every element of `nums`. The BFS distance `dist[v]` is exactly the Hamming distance from `v` to the nearest element of `nums`. Then each answer is `m - dist[x ^ mask]`.

## Approach

- `dist` is an array of size `2^m` filled with `-1`; set `dist[x] = 0` for every `x` in `nums` and start the queue with all of them.
- Expand layer by layer: from each queued value, flip each of the `m` bits; unvisited neighbors get the current layer number and join the next queue.
- For each original value, answer with `m - dist[x ^ mask]`.

```text
dist = array of size 2^m, filled with -1
for x in nums:
    dist[x] = 0
q = nums
layer = 1
while q is not empty:
    next = []
    for x in q:
        for b in 0 .. m-1:
            y = x XOR (1 << b)
            if dist[y] == -1:
                dist[y] = layer
                next.append(y)
    q = next
    layer += 1

mask = (1 << m) - 1
return [m - dist[x XOR mask] for x in nums]
```

BFS on an unweighted graph visits vertices in nondecreasing distance order, so `dist[v]` is the true minimum Hamming distance from `v` to `nums`; the hypercube is connected, so every vertex is reached. Applying the complement identity to that minimum gives the exact maximum. For `y = x` itself the distance to the complement is `m`, so the answer is never negative - it is `0` when all values coincide.

## Complexity

- **Time:** `O(2^m * m)` - each vertex is expanded once and flipping `m` bits per expansion.
- **Space:** `O(2^m)` for the distance array and queue.

## Edge cases

- Duplicate values in `nums`: each index gets the same answer, computed independently.
- All values equal: the nearest element to the complement is at distance `m`, so every answer is `0`.
- `nums` containing the whole universe: every answer is `m`.
- `m = 1`: answers are 0 or 1.
- `[9, 12, 9, 11], m = 4`: answers `[2, 3, 2, 3]`.
