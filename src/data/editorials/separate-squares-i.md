Given axis-aligned squares as `[x, y, l]`, find the lowest horizontal line whose area below equals the area above. This version counts overlapping area multiple times, so "area below `Y`" is simply the sum over squares of `l * clamp(Y - y, 0, l)` - no union computation is needed. The trap is reaching for the union/sweep machinery of the hard version, or trying to solve the equation per square: the line can cut different squares at different heights, but the area function is continuous and monotone, which makes binary search exact enough.

## Approach

- Total area `S = sum(l_i^2)`; the target below the line is `S / 2`.
- Search `Y` in `[0, max(y_i + l_i)]` for the smallest value with `below(Y) >= S / 2`.
- `below(Y)` sums, per square, `l * min(max(Y - y, 0), l)` - a clipped rectangle.
- Shrink the interval until it is at most `1e-5` wide and return the upper end.

```text
S = sum(l * l for [x, y, l] in squares)
hi = max(y + l for [x, y, l] in squares)
lo = 0
while hi - lo > 1e-5:
    mid = (lo + hi) / 2
    t = 0
    for [x, y, l] in squares:
        if y < mid:
            t += l * min(mid - y, l)
    if t >= S / 2:
        hi = mid
    else:
        lo = mid
return hi
```

`below(Y)` is continuous and non-decreasing, from `0` at the bottom to `S` at `hi`, so the set of `Y` with `below(Y) >= S / 2` is an interval `[Y*, hi]` and binary search converges to its left end. At `Y*` we have `below(Y*) = S / 2` by continuity (just below it the value is smaller), and the area above is `S - below`, also `S / 2`. The returned `hi` is within `1e-5` of `Y*`, inside the accepted tolerance.

## Complexity

- **Time:** `O(n log((max y + l) / 1e-5))` - about 48 checks for coordinates near `2 * 10^9`, each `O(n)`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- One square: the line is at `y + l / 2`.
- Several squares at the same height: the clipped sum handles them independently.
- Heavy overlap: counted multiple times, exactly as this version requires.
- Coordinates up to `10^9` with total area up to `10^12`: doubles have ample precision.
- A square entirely below the line contributes its full area; one entirely above contributes nothing.
