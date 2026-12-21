Given closed integer ranges, put each range into one of two groups so that any two overlapping ranges share a group, and count the ways. With $10^5$ ranges and coordinates up to $10^9$, checking overlaps pairwise is $O(n^2)$ - the trap - and the count needs a modulo because it can be $2^{10^5}$ in size.

## The key observation

Build the graph whose vertices are ranges and whose edges join overlapping ranges. Every connected component must lie entirely in one group, while different components are independent. With $c$ components each has two choices of group, so the answer is $2^c \bmod (10^9+7)$.

Overlap on its own is not transitive, but connectivity through chains is exactly what matters: $[1,2]$ and $[2,3]$ touch at 2, so they belong to the same component. Merging intervals finds the components in one sweep.

## Approach

Sort the ranges by start. Sweep with `mx`, the farthest end seen in the current component, and `cnt`, the number of components:

- If `start > mx`, the range begins beyond everything seen so far, so it opens a new component: `cnt += 1`.
- Otherwise it overlaps (or touches) the current merged interval, so it joins the component: extend `mx = max(mx, end)`.

Return $2^{cnt}$ modulo $10^9+7$ (`pow(2, cnt, mod)` in Python).

```text
sort ranges by start
cnt = 0
mx = -1
for start, end in ranges:
    if start > mx:
        cnt += 1
    mx = max(mx, end)
return pow(2, cnt, mod)
```

After sorting, when processing `[start, end]`, every earlier range ends at or before `mx` and every later range starts at or after `start`. If `start > mx`, no earlier range reaches `start`, so this range overlaps none of them, and no later range can overlap an earlier one before this - it starts the next component. If `start <= mx`, the new range shares the point `start` with the merged interval (the union of a connected chain is contiguous), so it merges into the same component, and `mx` is updated to the union's right end. Thus `cnt` ends as exactly the number of connected components, and their independence makes $2^{cnt}$ exact.

## Complexity

- **Time:** $O(n \log n)$ for sorting, plus $O(\log c)$ for the modular power.
- **Space:** $O(1)$ auxiliary besides the sort.

## Edge cases

- One range: one component, answer 2 (it goes to either group, the other stays empty).
- All disjoint: $c = n$, answer $2^n \bmod$.
- Touching ranges like $[1,2]$ and $[2,3]$: they overlap at 2, one component.
- Nested ranges: `mx` keeps the outer end.
- Coordinates up to $10^9$: only comparisons are used, never an array indexed by coordinate.
- Chains of many overlapping ranges: `mx` carries the union end across the whole chain.
