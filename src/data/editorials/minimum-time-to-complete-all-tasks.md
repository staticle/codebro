Tasks run concurrently: each task needs `duration_i` seconds somewhere inside its inclusive window `[start_i, end_i]`, and the computer may be on only when at least one task runs. Minimize the total on-time. Because tasks can be split and run in parallel, the answer is the size of the smallest set of time slots that meets every task's window at least `duration_i` times. Both the task count and the time range are at most 2000, so a per-slot greedy is affordable; the naive trap is to take the union of the windows, which ignores that one task can be spread over several slots.

## Approach

Sort tasks by end time, then keep a boolean array `on[t]` of slots where the computer is on. For each task in order:

- Count how many of its required seconds are already on inside `[start, end]` and reduce the remaining duration by that amount.
- While seconds are still needed, turn the computer on at the latest free slot, scanning backwards from `end`.

```text
sort tasks by end ascending
on[1..T] = false
ans = 0
for (start, end, duration) in tasks:
    for t = start..end:
        if on[t]: duration = duration - 1
    for t = end down to start while duration > 0:
        if not on[t]:
            on[t] = true
            duration = duration - 1
            ans = ans + 1
return ans
```

The greedy is justified by an exchange argument. Consider the task with the earliest end. Any slot turned on for it is best placed as late as possible: a later slot `t` is inside the window of every future task that contains an earlier slot, because future tasks end no earlier than the current one, so only their start can exclude `t` - and a later `t` is harder to exclude. Replacing an earlier chosen slot by a later free one therefore never hurts the remaining tasks. Processing by increasing end means each task is handled while all remaining tasks end at or after it, so by induction the greedy's on-set after each step is no larger than the prefix of any feasible schedule for the processed tasks, and the total on-time is minimal.

## Complexity

- **Time:** `O(m log m + m * T)` with `T <= 2000` - the per-task scans are at most a window length, roughly $4 \cdot 10^6$ steps.
- **Space:** `O(T)` for the `on` array.

## Edge cases

- A single task `[s, e, d]` with `d = e - s + 1` needs the whole window: the answer is `d`.
- Overlapping tasks share on-time; it is never double counted.
- Equal end times: the order among them does not matter, since they have the same deadline.
- Disjoint windows cannot share time: the answer is the sum of their durations.
- A task whose window is already fully covered contributes nothing.
- Time starts at 1, so index 0 is unused; the reference allocates a bit extra (2010 slots) to avoid boundary checks.
- The answer never exceeds 2000.
