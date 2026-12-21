Given up to `10^5` events `[start, end, value]`, choose at most two non-overlapping ones to maximize the sum of values. Intervals are inclusive, so an event starting exactly when another ends still overlaps - the next event must start at `end + 1` or later. Comparing every pair is `O(n^2)`, and two details trip people up: "at most two" means a single event is allowed, and a pair like `[1, 2]` and `[2, 3]` is invalid.

## The key observation

Sort the events by start time. If one event of a pair is fixed, the best partner is simply the most valuable event that starts after it ends. Precompute `f[i]` = maximum value among events `i .. n-1` (a suffix maximum), then a binary search finds the first event starting after `end`, and `f` at that index gives the best partner in `O(1)`.

## Approach

- Sort `events` by start time.
- Build `f` of length `n + 1` with `f[n] = 0` and `f[i] = max(f[i+1], events[i][2])`.
- For each event `[start, end, value]`, binary search for the first index whose start is greater than `end`.
- Candidate total is `value + f[idx]` (`f` is 0 when no event qualifies, covering the single-event case).
- Return the maximum candidate.

```text
sort events by start
f[n] = 0
for i = n-1 down to 0: f[i] = max(f[i+1], events[i].value)
ans = 0
for [start, end, value] in events:
    idx = first index with events[idx].start > end
    ans = max(ans, value + f[idx])
return ans
```

Take any optimal choice. If it has one event, the candidate for that event is at least its value because `f` is never negative. If it has two, let `a` be the one with the smaller start; when the loop reaches `a`, its partner starts after `a` ends, so it lies in the suffix the binary search selects, and `f` there is at least the partner's value - the candidate is at least the optimum. Conversely every candidate is feasible: `f[idx]` is either 0 or the value of an event starting strictly after `end`, so the two never overlap. Hence the maximum candidate equals the optimum.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; each event does one binary search.
- **Space:** `O(n)` for the suffix maximum array.

## Edge cases

- All events overlap: the answer is the largest single value, covered by `f[idx] = 0`.
- Exactly two events: if they overlap the better single value wins.
- Touching intervals (`end == start`): excluded because the search requires `start > end`.
- Several events share a start time: the sort keeps them adjacent and the search still finds the first strictly later start.
- Values are positive, so taking a second event never hurts when one is available.
- `f` has `n + 1` entries so `idx = n` is handled without branching.
