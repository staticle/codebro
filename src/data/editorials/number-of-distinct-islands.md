Count the distinct island shapes in a binary grid, where two islands are equal exactly when one can be translated onto the other - no rotation or reflection. The constraint that matters is that equality is translation-invariant, so a shape key must depend on relative structure, not absolute coordinates. The naive trap is hashing something too coarse (area, cell count, bounding-box size) or too fine (the raw list of coordinates), which merges different shapes or splits identical ones.

## Approach

The reference solution flattens each island with a DFS that records its walk as a string of direction codes, then puts those strings in a set.

1. Scan every cell. When a `1` is found, run a DFS from it with direction code `0` and collect the walk into a fresh list.
2. On entering `dfs(i, j, k)`, mark the cell as water so it is never visited again, and append the code `k`.
3. Try the four neighbors in a fixed order, using direction indices `1..4` (up, right, down, left). For each in-bounds neighbor that is still land, recurse with that direction index.
4. On leaving the call, append `-k`. The matching negative marker closes the entry, so the string encodes the shape of the DFS tree, not just the sequence of moves.
5. Join the walk, insert it into the set, clear the buffer, and finally return the set's size.

```text
shapes = set()
for each cell (i, j) that is land:
    path = []
    dfs(i, j, 0)
    shapes.add(join(path))

dfs(i, j, k):
    grid[i][j] = 0
    path.append(k)
    for h in 1..4:
        x = i + dir[h-1]; y = j + dir[h]
        if (x, y) in bounds and grid[x][y] == 1:
            dfs(x, y, h)
    path.append(-k)
```

Two islands produce the same string exactly when their DFS trees are isomorphic with the same relative directions: the walk records moves relative to the current cell, so translating an island changes nothing, while rotating or reflecting it permutes the direction codes and changes the string. The entry/exit pairs make the encoding unambiguous - a shape that branches differently cannot produce the same balanced sequence - so the set contains one element per distinct shape. Marking cells as water also guarantees each island is walked once.

## Complexity

- **Time:** $O(m \cdot n)$ - every cell is visited a constant number of times, and string building is linear in island size.
- **Space:** $O(m \cdot n)$ - the recursion depth and path buffer are bounded by one island, and the set holds at most $O(mn)$ characters in total.

## Edge cases

- No land at all: the set stays empty and the answer is `0`.
- A single land cell: the walk is `0 -0`, one distinct shape.
- Two identical shapes at different offsets: they produce the same string, so they count once.
- Rotated or mirrored copies: counted separately, as required.
- Islands touching the grid border: bounds checks handle them like any other cell.
