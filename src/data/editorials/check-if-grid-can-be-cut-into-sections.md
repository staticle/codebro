The grid dimension `n` is almost irrelevant: the input is really a set of non-overlapping rectangles, and we must decide whether two cuts - both horizontal or both vertical - can split them into three non-empty groups without cutting any rectangle. With up to `10^5` rectangles and `n` up to `10^9`, trying pairs of cut coordinates is hopeless and iterating grid lines is worse. The naive trap is to think in terms of grid cells instead of the rectangles' intervals.

## The key observation

A cut may not pass through the interior of a rectangle, so along the chosen axis every cut must fall in a gap between the rectangles' projections. Project each rectangle onto the y-axis as `[y1, y2]` (or the x-axis as `[x1, x2]`). Two cuts are possible exactly when the union of these intervals has at least three separate blocks: the two cuts go in the gaps between blocks, and each block supplies at least one rectangle to a section.

## Approach

Sweep events along one axis. For y, emit `(y1, start)` and `(y2, end)` for every rectangle; do the same for x. Sort by coordinate, processing `end` before `start` on ties. Keep an `overlap` counter: `start` increments it, `end` decrements it. Whenever it drops back to zero, a block has just closed, so increment `lines`. Return true if either axis yields `lines >= 3`.

```text
count_blocks(events):
    sort events by (coordinate, marker)   # end (0) before start (1)
    lines = 0
    overlap = 0
    for value, marker in events:
        if marker == end: overlap -= 1
        else:             overlap += 1
        if overlap == 0:  lines += 1
    return lines

checkValidCuts(n, rectangles):
    y_events = [(y1, start), (y2, end) for each rect]
    x_events = [(x1, start), (x2, end) for each rect]
    return count_blocks(y_events) >= 3 or count_blocks(x_events) >= 3
```

After all events at coordinate `v` are processed, `overlap` equals the number of rectangles with `start <= v < end` - precisely those crossing the open slab just after `v`. Hitting zero means a cut anywhere in that slab separates rectangles cleanly. Because ends are processed before starts, rectangles that merely touch at `v` are treated as separate blocks, and cutting exactly at the shared boundary remains valid. Each zero yields one maximal block, so `lines` is the block count. With three blocks, two cuts in the two internal gaps give three sections, each holding at least one rectangle with none split. With fewer than three blocks, two cuts cannot produce three non-empty sections without crossing a rectangle. Checking both axes covers both allowed cut directions.

## Complexity

- **Time:** `O(R log R)` for the sorts, where `R` is the number of rectangles.
- **Space:** `O(R)` for the event lists.

## Edge cases

- Rectangles touching at a shared coordinate become separate blocks thanks to end-before-start ordering.
- One rectangle spanning the whole grid leaves one block per axis, so the answer is `false`.
- `n` is never used; only rectangle coordinates matter.
- Three rectangles stacked with gaps return `true` even when their x-ranges all overlap.
- A valid cut on either axis suffices; the two checks are OR-ed.
- Boundaries at 0 or `n` are harmless - with three blocks the inner gaps still exist.
