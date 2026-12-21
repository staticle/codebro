Recolor the four-connected region around `(sr, sc)` whose pixels share the starting pixel's original color. The naive trap is comparing neighbors to the new color instead of the original one - once the start is recolored, that test still succeeds on the start and the recursion never terminates - and treating diagonal neighbors as connected, which would bleed the fill across corners.

## Approach

Depth-first search carrying the original color:

- `oc = image[sr][sc]`.
- If `oc == color`, return the image immediately: nothing changes, and recursing would loop forever.
- `dfs(i, j)`: set `image[i][j] = color`, then for each of the four side neighbors `(x, y)` that is in bounds and still equals `oc`, recurse.
- Start `dfs(sr, sc)` and return the image.

```text
dfs(i, j):
    image[i][j] = color
    for each (di, dj) in [(-1,0),(1,0),(0,-1),(0,1)]:
        x, y = i + di, j + dj
        if 0 <= x < m and 0 <= y < n and image[x][y] == oc:
            dfs(x, y)

oc = image[sr][sc]
if oc != color:
    dfs(sr, sc)
return image
```

A cell is recolored exactly once: after `image[i][j] = color`, it no longer equals `oc` (the guard guarantees `color != oc`), so it can never be entered again. Therefore the recursion terminates and visits only cells of the original-color component. Conversely, every cell of that component is reachable from the start by a path of same-colored side-adjacent cells, and along that path each cell is still `oc` when first reached, so all of them are visited. Pixels of other components keep their colors because the search never steps into a cell whose color differs from `oc`.

## Complexity

- **Time:** $O(mn)$ - each pixel is visited at most once.
- **Space:** $O(mn)$ worst-case recursion depth (a single-color image can snake through every cell).

## Edge cases

- `color == image[sr][sc]`: return unchanged, as in the second example.
- A 1x1 image.
- Start at a corner or edge: bounds checks keep the search inside.
- The whole image one color: everything is recolored.
- Disconnected patches of the same original color are not touched - only the connected component changes.
- The new color may equal another region's color; that region is untouched because it is never reached.
