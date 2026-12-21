You are given `n` axis-aligned rectangles by their bottom-left and top-right corners, and want the largest square that fits inside the region shared by at least two of them. With `n` up to 1000, trying every triple or building a full arrangement of the plane is the trap; the pairwise case is already enough, and there are only about half a million pairs.

## The key observation

If a square fits in the intersection of some set `S` of rectangles with `|S| >= 2`, it also fits in the intersection of any two rectangles from `S`, because intersecting more sets only shrinks the region. So the best multi-rectangle region can never beat the best pairwise region, and the maximum over pairs is the answer. For a pair, the shared region is the rectangle `[max(x1,x3), min(x2,x4)] x [max(y1,y3), min(y2,y4)]`, and the largest square inside a `w x h` rectangle has side `min(w, h)`.

## Approach

- For every pair `i < j`, compute `w = min(x2, x4) - max(x1, x3)` and `h = min(y2, y4) - max(y1, y3)`.
- Let `e = min(w, h)`. If `e > 0` - the rectangles overlap with positive area - update `ans = max(ans, e * e)`.
- Return `ans`, which stays `0` when no pair overlaps.

```text
ans = 0
for i < j:
    w = min(topRight[i].x, topRight[j].x) - max(bottomLeft[i].x, bottomLeft[j].x)
    h = min(topRight[i].y, topRight[j].y) - max(bottomLeft[i].y, bottomLeft[j].y)
    e = min(w, h)
    if e > 0:
        ans = max(ans, e * e)
return ans
```

Each overlapping pair is measured with exactly the size of its intersection, and the key observation says every feasible square belongs to at least one such intersection, so the maximum recorded is both feasible and optimal. The `e > 0` guard matters: a negative or zero `w` or `h` means the rectangles only touch or miss, and squaring a negative `e` would invent area that does not exist.

## Complexity

- **Time:** `O(n^2)` - every pair is processed in constant time.
- **Space:** `O(1)` beyond the input.

## Edge cases

- No pair intersects: every `e <= 0`, answer `0`.
- Edge-touching rectangles: `e == 0`, correctly not counted.
- One rectangle containing another: the intersection is the inner one, handled like any other pair.
- Shared region wider than tall (or the reverse): the square is limited by the shorter side.
- Coordinates up to `10^7`: areas reach `10^14`, so use 64-bit integers in fixed-width languages.
- Three or more rectangles sharing a region: some pair inside that family has an intersection at least as large.
