A rectangular wall has rows of bricks, each row the same total width, and we draw one vertical line from top to bottom, not along either outer edge. A brick crossed by the line counts; passing exactly along a brick's edge does not. Return the minimum number of bricks crossed. Rows can be long and bricks wide, so iterating over every possible x-coordinate and summing per row would be far too slow. The naive traps are forgetting the outer edges are forbidden - they would trivially cross nothing - and recomputing each row's prefix sums for every candidate line.

## Approach

The line crosses the fewest bricks where the most brick edges line up vertically. For each row, walk its bricks, accumulating the running width, and count every interior edge - that is, every prefix sum except the row's final total width, which is the forbidden outer edge. A hash map records how many rows have an edge at each position. If the most common edge position occurs in `m` rows, a line there crosses `n - m` bricks; if no interior edge exists, every line crosses all `n` rows.

```text
cnt = empty map
for row in wall:
    s = 0
    for x in row[0 .. len(row) - 2]:
        s += x
        cnt[s] += 1
best = max(cnt.values(), default 0)
return len(wall) - best
```

For a line at position `x` strictly inside the wall, a row is crossed exactly when `x` is not one of that row's interior edges, because the bricks tile the row without gaps. So the crossed count is `n - cnt[x]`, and minimizing it means maximizing `cnt[x]`. The loop counts each row's interior edges exactly once, so `cnt[x]` is the number of uncrossed rows, and subtracting the maximum from `n` gives the minimum crossed. Skipping the last brick of each row is what enforces the "not along the outer edge" rule; without it, `x = 0` would always win with zero crossings.

## Complexity

- **Time:** `O(B)` where `B` is the total number of bricks - each brick is touched once, and map operations are expected `O(1)`.
- **Space:** `O(B)` in the worst case for the distinct edge positions, typically much less.

## Edge cases

- Every row is a single brick: the map stays empty, `best` is 0, and the answer is `n` - any interior line crosses all rows.
- One row with several bricks: a line on an interior edge crosses nothing, answer 0.
- Repeated edge positions across rows: they accumulate in the same counter entry.
- Very wide bricks (up to $2^{31} - 1$): prefix sums can exceed 32-bit range, so use a 64-bit accumulator.
- Rows of different brick counts are fine - only the edge positions matter, not the number of bricks.
