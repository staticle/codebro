You are given a list of available closed intervals and a list of target closed intervals. Pick as few available intervals as possible so that every real point inside any target interval lies in at least one picked interval; return -1 when that is impossible. Both lists can hold 5 * 10^4 intervals with endpoints up to 10^5. The naive traps are enumerating subsets, running a DP over every coordinate, or covering each target independently - one interval may straddle several targets, so per-target choices cannot be combined blindly.

## The key observation

This is the classic minimum-intervals-to-cover-a-segment greedy, run over the union of the targets in left-to-right order. Keep `cur`, the right end of an already covered prefix (start at 0, below every coordinate). For the next target `[l, r]` with `cur < r`, the first uncovered point is `p = max(l, cur)`. Every interval able to cover `p` must start at or before `p`; among those, picking the one that reaches farthest right can never hurt, because any solution must cover `p` with some interval and the farthest-reaching one dominates it. Sorting the available intervals and keeping a single forward pointer means each is inspected once.

## Approach

- Sort `availableIntervals` and `targetIntervals` by left endpoint.
- Keep `ans = 0`, `cur = 0` and pointer `i = 0`.
- For each target `[l, r]`, while `cur < r`:
  - Let `p = max(l, cur)`, the first uncovered point.
  - Consume every available interval starting at or before `p`, tracking `nxt`, the farthest right end.
  - If `nxt < p` or `nxt == cur`, nothing extends coverage: return -1.
  - Otherwise set `cur = nxt` and increment `ans`.
- Return `ans`.

```text
sort available by start, targets by start
ans = 0, cur = 0, i = 0
for [l, r] in targets:
    while cur < r:
        p = max(l, cur)
        nxt = cur
        while i < len(available) and available[i].start <= p:
            nxt = max(nxt, available[i].end)
            i += 1
        if nxt < p or nxt == cur: return -1
        cur = nxt
        ans += 1
return ans
```

The invariant is that after each greedy step, `[0, cur]` is covered with `ans` intervals and no solution covers the processed target points with fewer. At the first uncovered point `p`, any feasible solution must contain an interval covering `p`, hence one starting at or before `p`; replacing that interval with the farthest-reaching one from the same set keeps every point it covered covered, so the exchange preserves feasibility without increasing the count. Consumed intervals can be forgotten because their ends are at most `cur` and future gaps start at or after `p`, so they can never extend coverage again. If no interval extends, `p` is uncoverable and -1 is correct.

## Complexity

- **Time:** `O(a log a + t log t)` for the two sorts plus `O(a + t)` for the scans, where `a` and `t` are the list sizes.
- **Space:** `O(1)` beyond the sorted inputs.

## Edge cases

- A target already covered by the prefix (`cur >= r`) adds no interval.
- A gap before any available interval starts yields -1.
- Overlapping available intervals are all consumed in one greedy step; only the farthest end matters.
- One long available interval may cover several targets, which is why targets share one covered prefix.
- Duplicate or nested targets change nothing because the prefix never shrinks.
- Intervals may extend beyond the targets; extra coverage is harmless.
