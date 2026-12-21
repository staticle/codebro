Merge all overlapping or touching occupied intervals, then remove every integer point of the free interval `[freeStart, freeEnd]`, returning the remaining occupied intervals sorted, non-overlapping, and with the minimum possible count. Up to `5 * 10^4` intervals with coordinates up to `10^9`. The trap is carving out the free interval before merging: one busy block that straddles the free interval shatters into pieces that look separate, and "touching" intervals like `[1, 1]` and `[2, 2]` must merge, not merely overlap.

## Approach

- Sort by start.
- Merge into disjoint blocks: keep a list `busy`; for each interval, if the last block satisfies `last[1] + 1 >= cur[0]` (overlap or touch), extend it to `max(last[1], cur[1])`; otherwise start a new block. The `+ 1` is what makes touching intervals merge.
- For each merged block `[s, e]`: if `e < freeStart` or `s > freeEnd`, it misses the free interval entirely - keep it. Otherwise emit `[s, freeStart - 1]` when `s < freeStart`, and `[freeEnd + 1, e]` when `e > freeEnd`.

```text
sort intervals by start
busy = [first interval]
for each next interval (s, e):
    if busy.last[1] + 1 < s: busy.append([s, e])
    else: busy.last[1] = max(busy.last[1], e)
ans = []
for (s, e) in busy:
    if e < freeStart or s > freeEnd:
        ans.append([s, e])
    else:
        if s < freeStart: ans.append([s, freeStart - 1])
        if e > freeEnd: ans.append([freeEnd + 1, e])
return ans
```

After merging, consecutive blocks satisfy `next[0] >= prev[1] + 2`, so they are separated by at least one free integer. Removing the free interval deletes a contiguous middle from each block, leaving at most two pieces per block; the two pieces straddle the free interval and so never touch each other, and pieces from different blocks inherit the gap of at least 2, so the output stays disjoint, sorted, and minimal - each block contributes exactly the pieces that survive. The guards `s < freeStart` and `e > freeEnd` ensure every emitted piece is non-empty (`freeStart - 1 >= s` and `freeEnd + 1 <= e` whenever they are emitted).

## Complexity

- **Time:** `O(m log m)` for the sort; merging and carving are `O(m)`.
- **Space:** `O(m)` for the merged blocks and the answer.

## Edge cases

- Free interval swallows a block entirely: the block disappears.
- `freeStart == freeEnd`: single-point removal.
- Free interval disjoint from all blocks: output equals the merged blocks.
- Touching blocks `[1, 1]` and `[2, 2]` merge to `[1, 2]` before carving.
- `freeStart` equal to a block's start: no left piece, since `s < freeStart` is false.
- Single input interval.
