`rampart` holds sorted, non-overlapping spans `[x, y]`. Every rampart expands by the same total length `w`, split arbitrarily between its left and right side, and expansions must not create overlaps. The two end ramparts can expand outward freely, so they never constrain `w`. Maximize `w`. Trying all splits is exponential; the key is that feasibility is monotone, so binary search the answer and check a candidate greedily.

## Approach

For a fixed `w`, sweep the interior ramparts left to right while tracking `last`, the right edge of the previously expanded rampart. Start with `last = rampart[0][1]`: the first rampart can spend all of its expansion to the left, which is unbounded. For interior rampart `[x, y]` the free space on its left is `a = x - last`. If `a >= w` it can expand entirely left and its right edge stays `y`; otherwise it must expand right by `w - a`, and that new right edge must not pass the next rampart's left edge.

```text
check(w):
    last = rampart[0][1]
    for i = 1 .. n - 2:
        a = rampart[i][0] - last
        b = max(w - a, 0)
        if rampart[i][1] + b > rampart[i + 1][0]: return false
        last = rampart[i][1] + b
    return true

left = 0
right = gap(0,1) + gap(1,2)
while left < right:
    mid = (left + right + 1) / 2
    if check(mid): left = mid
    else: right = mid - 1
return left
```

The check is a greedy with the invariant that `last` is the smallest possible right boundary after satisfying all earlier ramparts; expanding no further right than forced leaves the most room for the rest, so if the greedy fails, no other split succeeds. Feasibility is downward closed - a plan for `w` also works for any smaller value - so binary search with the upper-midpoint rounding finds the largest feasible `w`. The initial upper bound is correct because interior rampart 1 must fit `w` between its two neighbours.

## Complexity

- **Time:** $O(n \log C)$ where $C \le 2 \cdot 10^8$ is the coordinate range - about 28 checks.
- **Space:** $O(1)$ extra.

## Edge cases

- `n = 3`: one interior rampart, bound is its two surrounding gaps.
- `w = 0` is always feasible, so an answer always exists.
- Touching spans (gap 0): the bound can be 0.
- Very large gaps: binary search handles them without enumerating splits.
- The check must compare against the next rampart's original left edge, not its expanded one.
