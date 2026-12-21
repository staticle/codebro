At most 100 rectangles with sides at most 100, so a single scan is enough. The only real trap is comparing diagonal lengths with floating point: $\sqrt{l^2 + w^2}$ can tie or nearly tie, and the tie rule - maximum area among equal diagonals - needs exact comparison. Compare squared diagonals instead: they are integers and preserve order, since square root is strictly increasing.

## Approach

Keep two variables: `mx`, the best squared diagonal seen so far, and `ans`, the maximum area among rectangles attaining `mx`. For each rectangle compute $t = l^2 + w^2$ and $area = l \cdot w$. If $t > mx$, this rectangle has the longest diagonal so far, so replace both (`mx = t`, `ans = area`). If $t = mx$, keep the larger area. If $t < mx$, ignore it.

```text
ans = 0; mx = 0
for (l, w) in dimensions:
    t = l*l + w*w
    if t > mx:
        mx = t
        ans = l*w
    else if t == mx:
        ans = max(ans, l*w)
return ans
```

After processing each rectangle, `mx` is the maximum squared diagonal among them and `ans` is the maximum area among rectangles whose squared diagonal equals `mx`. The strict-improvement branch re-establishes the invariant for a new maximum; the equality branch only widens the area choice; smaller diagonals cannot affect either variable. Because $u^2 + v^2$ is order-equivalent to $\sqrt{u^2 + v^2}$, the final `ans` is the required area.

## Complexity

- **Time:** $O(n)$ - one pass over the rectangles.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- One rectangle: its area is returned.
- Equal diagonals with different areas, e.g. `[[3,4],[4,3]]`: both have $t = 25$, so the maximum area 12 wins.
- The largest diagonal appears before the last rectangle: the strict branch already stored its area, and later ties can only increase it.
- Squares ($l = w$) are handled like any other rectangle.
- Sides are at most 100, so $l^2 + w^2 \le 20000$ and the area fits easily in 32-bit integers.
- Duplicate dimensions: the tie branch keeps the same area, which is harmless.
