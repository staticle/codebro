Stones sit at distinct positions on a line. A move takes an endpoint stone and puts it on an empty square where it is no longer an endpoint, until the stones are consecutive. Return the minimum and maximum possible number of moves. Simulating the game or searching states is the trap; both answers have closed forms after sorting.

## Approach

Sort the stones first.

- **Maximum:** each move pulls an extreme stone inward, so the most you can do is eliminate one empty cell at a time. Anchoring the final block at the right end, the empty cells between `stones[1]` and `stones[n-1]` can all be filled one per move: `stones[n-1] - stones[1] - (n - 2)`. Anchoring at the left end gives `stones[n-2] - stones[0] - (n - 2)`. Take the larger, which is `max(stones[n-1] - stones[1], stones[n-2] - stones[0]) - (n - 2)`.
- **Minimum:** in the final block of $n$ consecutive cells, the stones that never moved lie in some window of width $n$. Find the longest window `[i..j]` with `stones[j] - stones[i] + 1 <= n`; the other `n - (j - i + 1)` stones move in, one per move. One exception: when the window holds `n-1` consecutive stones (`stones[j] - stones[i] == n - 2`), the leftover stone cannot legally fill the single hole in one move - it would still be an endpoint - so that case costs 2.

```text
sort stones
n = len(stones)

mx = max(stones[n-1] - stones[1], stones[n-2] - stones[0]) - (n - 2)

mn = n
i = 0
for j in 0 .. n-1:
    while stones[j] - stones[i] + 1 > n:
        i += 1
    if j - i + 1 == n - 1 and stones[j] - stones[i] == n - 2:
        mn = min(mn, 2)
    else:
        mn = min(mn, n - (j - i + 1))
return [mn, mx]
```

For the minimum, any final block of $n$ cells contains stones that were already there, and that subset fits a window of width $n$. Conversely, for any such window every outside stone can be moved into a missing cell one at a time, so `n - window size` moves suffice; the only obstruction is the `n-1`-consecutive window, where the hole is adjacent to the block and the outside stone would remain an endpoint, the case charged 2. The window loop keeps the largest, so the minimum is right.

For the maximum, define $P = \max(y_n - y_2, y_{n-1} - y_1) - (n-2)$ on sorted positions $y_1 < \dots < y_n$. At the start $P$ is the formula, and it is 0 exactly when the stones are consecutive. A move removes an extreme and reinserts it strictly inside, so the old second extreme becomes the new extreme and the new second extreme is at least one smaller; the other term cannot grow. Hence $P$ drops by at least one per move, giving the upper bound. Moving the endpoint right beside the second extreme attains one drop per move, so the bound is tight.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the sliding window.
- **Space:** `O(1)` beyond the sorted array.

## Edge cases

- Already consecutive: `mn = 0` and both spans in the max formula give 0.
- `n = 3`, e.g. `[7,4,9]`: sorted `[4,7,9]` gives `[1,2]`.
- `n-1` consecutive stones plus one far stone, e.g. `[1,2,3,4,10]`: `mn = 2`.
- Huge coordinates: only differences are used, so nothing overflows.
- Positions are distinct, so a window never contains duplicates.
