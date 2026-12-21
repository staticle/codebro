Days `1..days` are available, `meetings` gives inclusive intervals (possibly overlapping or nested), and we count the days covered by no meeting. `days` up to $10^9$ rules out a boolean array per day, and `n` up to $10^5$ rules out checking each day against every meeting; summing interval lengths also double-counts overlaps. Sorting by start and sweeping with the furthest covered day gives `O(n log n)`.

## Approach

- Sort the meetings by start.
- Keep `last`, the furthest day covered by any meeting seen so far (initially 0), and `ans`, the free days counted so far.
- For each `[st, ed]`: if `st > last`, the days `last + 1 .. st - 1` are free, so add `st - last - 1`; then `last = max(last, ed)`.
- After the loop, the tail `last + 1 .. days` is free: add `days - last`.

```text
sort meetings by start
ans = 0
last = 0
for (st, ed) in meetings:
    if st > last:
        ans += st - last - 1
    last = max(last, ed)
ans += days - last
return ans
```

Before each meeting is handled, `last` is the largest day covered by the meetings already processed, and every day in `1..last` is covered by at least one of them. The remaining meetings all start at `st` or later, so no day in `last + 1 .. st - 1` can ever be covered - and none of the processed meetings reaches past `last` - so that gap is counted exactly once. Using `max` handles intervals contained in an earlier one, whose end never extends coverage. After the last meeting, `last + 1 .. days` is the final gap, possibly empty.

## Complexity

- **Time:** `O(n log n)` for the sort plus an `O(n)` sweep.
- **Space:** `O(1)` extra beyond the input (the sort is in place in the references).

## Edge cases

- One meeting `[1, days]`: answer 0.
- Overlapping `[1, 3]` and `[2, 4]`: treated as `[1, 4]`.
- Nested `[1, 10]` and `[3, 4]`: the inner one changes nothing.
- Gaps before the first meeting and after the last are both counted.
- `days = 1` with the only meeting `[1, 1]`: answer 0.
