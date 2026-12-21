Given points `trees[i] = [x, y]`, return all points lying exactly on the perimeter of the convex hull, in any order. Two traps: returning only the hull vertices, which drops trees standing on a fence edge, and testing every point against every line, which is $O(n^3)$ for $n = 3000$. The right tool is Andrew's monotone chain, which is $O(n \log n)$ and naturally keeps collinear boundary points when the turn test uses a strict inequality.

## Approach

Sort the points lexicographically. `cross(a, b, c)` measures the turn at `b` going from `a` toward `c`: positive is a left turn, negative a right turn, zero collinear.

Build the lower hull with a stack: for each point `i`, while the stack has at least two points and `cross(stk[-2], stk[-1], i) < 0`, pop - the middle point makes a right turn and cannot be on the lower boundary. Because the test is `< 0` rather than `<= 0`, collinear points stay on the hull, which is exactly what this problem wants. Mark pushed points as visited, then push `i`. The first pass ends at the rightmost point.

Then build the upper hull by scanning from `n - 2` down to `0`, skipping visited points, popping only points added in this second pass (`len(stk) > m`, where `m` is the length after the lower pass) while the turn is a right turn. Finally pop the duplicate starting point and return the points at the remaining stack indices.

```text
cross(a, b, c) = (b.x - a.x)*(c.y - b.y) - (b.y - a.y)*(c.x - b.x)

if n < 4: return trees
sort trees by (x, y)
vis = [false]*n
stk = [0]
for i in 1..n-1:
    while len(stk) > 1 and cross(stk[-2], stk[-1], i) < 0:
        vis[stk.pop()] = false
    vis[i] = true
    stk.push(i)
m = len(stk)
for i in n-2 down to 0:
    if vis[i]: continue
    while len(stk) > m and cross(stk[-2], stk[-1], i) < 0:
        stk.pop()
    stk.push(i)
stk.pop()
return [trees[i] for i in stk]
```

The monotone-chain invariant is that the stack always holds the lower convex chain of the points seen so far, with collinear points included: a right turn means the middle point lies strictly above the chord, so it cannot be on the lower boundary, while a left turn or a straight line keeps the chain convex. The upper pass mirrors this from the right, and `vis` prevents re-adding lower-chain points. The strict `< 0` pop condition keeps every collinear point, so trees lying on an edge are reported, not just corners. With `n < 4` every point is on the boundary and is returned directly. Popping the final element removes the repeated start point.

## Complexity

- **Time:** $O(n \log n)$ - sorting dominates; each point is pushed and popped at most once per pass.
- **Space:** $O(n)$ - the stack, the visited array and the output.

## Edge cases

- `n <= 3`: every point is returned unchanged, even if collinear.
- All points collinear: the lower chain keeps them all, the upper pass skips them, and the full line is returned.
- Collinear points along a hull edge: kept by the strict inequality - the main reason `<= 0` would be wrong here.
- Same x-coordinate: the lexicographic sort orders by `y`, so vertical edges are handled.
- Interior points: popped during the lower pass and never visited by the upper pass, so they are excluded.
