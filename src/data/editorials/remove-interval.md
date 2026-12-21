`intervals` is a sorted list of disjoint half-open intervals `[a, b)` representing a set of real numbers, and `[x, y)` must be removed from it. The result is the same kind of representation: sorted, disjoint, with the removed points gone.

The trap is to think in terms of merging or rebuilding the whole set, or to mishandle half-open boundaries. Because the intervals are disjoint and sorted, each one interacts with `[x, y)` independently, and the answer is just the per-interval leftovers in order.

## The key observation

For one interval `[a, b)`, the kept part is `[a, b) \ [x, y)`. It is empty, the whole interval, or one or two pieces:

- If `b <= x` or `a >= y`, the interval does not overlap the removed range - keep it whole.
- Otherwise it overlaps: keep `[a, x)` if `a < x`, and keep `[y, b)` if `b > y`.

Boundary handling matters: `b == x` or `a == y` counts as no overlap, because the intervals are half-open and only touch at a point.

## Approach

Scan the intervals once, applying the case analysis and appending nonempty pieces to the result. The reference solutions all do exactly this with the removed range unpacked into `x, y`.

```text
x, y = toBeRemoved
ans = []
for [a, b] in intervals:
    if a >= y or b <= x:
        ans.append([a, b])
    else:
        if a < x: ans.append([a, x])
        if b > y: ans.append([y, b])
return ans
```

Every real number in `[a, b)` is either outside `[x, y)` or inside it. If the interval does not overlap, all of it is outside and is kept. If it overlaps, the outside part is exactly `[a, min(b, x))` plus `[max(a, y), b)`, and the two `if`s emit exactly the nonempty ones - under `a < x` and `b > y` respectively. Since the input intervals are disjoint, each point is processed once, and since they are sorted and pieces are emitted in input order with left pieces before right pieces, the output is sorted and disjoint. The union of the emitted pieces is precisely `intervals` minus `[x, y)`.

## Complexity

- **Time:** `O(n)` - one pass with constant work per interval.
- **Space:** `O(1)` extra beyond the output list.

## Edge cases

- `[x, y)` entirely outside every interval: the input is returned unchanged.
- An interval fully inside `[x, y)`: it is dropped.
- `[x, y)` splitting an interval in the middle: two pieces are emitted, in order.
- Touching boundaries (`b == x` or `a == y`): the interval is kept whole, since the sets share no point.
- Negative coordinates: plain comparisons, no special handling.
- Several intervals cut by the same removal: each is processed independently.
- Removing everything: the result is empty.
