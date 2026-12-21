Squares are dropped one at a time onto the x-axis, and after each drop we report the height of the tallest stack so far. Each square occupies the half-open span `[left, left + side)` on the x-axis, so it overlaps another square only when their integer footprints share a coordinate; brushing edges do not stack. The constraint that matters is the coordinate range: `left` can be near $10^9$, so an array indexed by x-coordinate is impossible. The naive trap is maintaining per-coordinate heights, or reporting each new square's own top instead of the running maximum.

## Approach

The reference solution uses a dynamically allocated segment tree over the coordinate range `[1, 10^9]` that supports range maximum queries and range assignment, with lazy propagation.

1. For a square `[l, w]`, let `r = l + w - 1` be its inclusive footprint.
2. Query the maximum height currently standing anywhere in `[l, r]`. That is where the square's bottom rests.
3. Its top is `h = query(l, r) + w`. Update the running maximum with `h` and append that maximum to the answer.
4. Assign `h` to the whole range `[l, r]`: the new square now covers everything below it there.

```text
tree = segment tree over [1, 1e9], all heights 0
ans = []; tallest = 0
for (l, w) in positions:
    r = l + w - 1
    h = tree.query(l, r) + w
    tallest = max(tallest, h)
    ans.append(tallest)
    tree.modify(l, r, h)
return ans
```

Each node stores the maximum over its interval and a pending assignment. `query` pushes the assignment down before descending and returns the maximum of the fully covered pieces; `modify` assigns on fully covered nodes and recomputes parents from children afterwards. The invariant is that after each drop the tree stores the exact top height at every x-coordinate. A square rests on the highest obstacle under its footprint, so `h` is exactly its top, and assigning the whole footprint is correct because the square is above everything it overlaps. `tallest` is the prefix maximum of all tops, which is precisely what the output asks for after each drop.

## Complexity

- **Time:** $O(n \log C)$ - each drop performs one query and one assignment, each touching $O(\log C)$ nodes with $C = 10^9$ (about 30 levels).
- **Space:** $O(n \log C)$ for the dynamically created segment tree nodes, proportional to the ranges actually touched.

## Edge cases

- Non-overlapping squares: the query returns `0`, each top is its side length, and the maximum may stay unchanged.
- Edge-touching squares, e.g. `[1, 2]` then `[3, 2]`: the second footprint starts at `3`, after `r = 2`, so nothing stacks.
- One square fully inside a taller earlier one: the query sees the taller height and the assignment raises that interval to the new top.
- Side length `1`: the footprint is a single coordinate.
- A single square: the answer has one entry, its side length.
- Very large `left`: dynamic nodes mean memory depends on drops, not on the coordinate span.
