Tasks must be processed in order, carrying unfinished work into the next shift, and a shift that finishes everything ends immediately with its leftover time discarded and processing restarted from task `0`. After each of up to `10^5` shifts, report how many tasks are unfinished - a task in progress counts as unfinished. With `10^5` tasks and shifts, rescanning tasks per shift is `O(n * s) = 10^10`, the trap; the other trap is carrying leftover time past a completing shift, which the rules explicitly discard.

## Approach

- Precompute the prefix sums `s` of the task times.
- Keep the state `(i, cur)`: tasks before `i` are done, and `cur` units of work are done on task `i`, so `tasks[i] - cur` is what remains.
- For each shift, if it is too short to finish task `i`, add its time to `cur`; the answer is `m - i`.
- Otherwise let `t` be the leftover. If `t` covers all of tasks `i + 1..m - 1`, everything is done: reset `i = cur = 0` and answer `0`.
- Else binary search for the first index `l > i` whose tasks through `l` do not fit in `t` - tasks `i + 1..l - 1` finished, task `l` is partially done. Set `cur = t - (s[l] - s[i + 1])`, `i = l`, and answer `m - l`.

```text
s = prefix sums of tasks (s[0] = 0)
i = 0; cur = 0
for each shift time sh:
    if sh < tasks[i] - cur:
        cur += sh
        ans = m - i
    else:
        t = sh - (tasks[i] - cur)
        if t >= s[m] - s[i + 1]:
            i = 0; cur = 0; ans = 0
        else:
            lo, hi = i + 1, m - 1        # first l with s[l+1] - s[i+1] > t
            while lo < hi:
                mid = (lo + hi) // 2
                if t < s[mid + 1] - s[i + 1]: hi = mid
                else: lo = mid + 1
            cur = t - (s[lo] - s[i + 1])
            i = lo; ans = m - i
```

The state `(i, cur)` summarizes all progress: prefix sums turn "how many tasks fit in `t`" into a logarithmic search, and the binary search's predicate is monotone in `l`. In both branches the new `cur` is strictly less than `tasks[i]` - a short shift leaves `cur` below the task's duration by construction, and the partial-fit branch has `t < s[l + 1] - s[i + 1]`, so `cur < tasks[l]` - meaning task `i` is genuinely unfinished and every task from `i` on is counted, giving `m - i`. The completing-shift branch discards `t` exactly as the restart rule requires.

## Complexity

- **Time:** `O(m + s log m)` - prefix sums once, one binary search per shift.
- **Space:** `O(m)` for the prefix sums.

## Edge cases

- One task longer than every shift: it stays in progress across all shifts.
- A shift that exactly completes the last task: leftover `0`, restart applies.
- Shifts larger than the total task time: each resets to `0` unfinished.
- Sums of times reach `10^14`; use 64-bit integers.
- A task partially done then finished later: `cur` carries the remainder, never the overshoot.