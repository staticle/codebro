`logs` is sorted by `leaveTime` and task `i` starts exactly when task `i-1` ends, with task `0` starting at time `0`. So each task's duration is `leaveTime[i] - leaveTime[i-1]` (using `0` before the first log), and one pass is enough. The naive trap is two-fold: forgetting that the first task starts at `0` rather than at its own leave time, and mishandling ties - the problem asks for the smallest employee id, not the first or last one seen.

## Approach

- Keep `last = 0` (the previous leave time), `mx = 0` (best duration so far) and `ans = 0` (employee holding it).
- For each `[uid, t]` in order, compute `dur = t - last`.
- If `dur > mx`, or `dur == mx` and `uid < ans`, replace `ans = uid` and `mx = dur`.
- Set `last = t` and continue.
- Return `ans`.

```text
last = 0
mx = 0
ans = 0
for (uid, t) in logs:
    dur = t - last
    if dur > mx or (dur == mx and uid < ans):
        ans = uid
        mx = dur
    last = t
return ans
```

After each iteration, `mx` is the maximum duration among the tasks processed so far and `ans` is the smallest employee id that attained it. This holds initially (no task processed, `mx = 0` is below every real duration) and is preserved by the update: the new task's duration is computed exactly because the previous task ended at `last`, and the condition replaces the pair only on a strictly longer task or on an equal duration with a smaller id. When the loop ends every task has been considered, so `ans` is the required id.

## Complexity

- **Time:** `O(L)` where `L = logs.length` - a single pass.
- **Space:** `O(1)`.

## Edge cases

- One log: its duration is `t - 0` and that id is returned.
- Tie between employees, e.g. `[[0, 2], [1, 4]]`: durations are both `2`, and the smaller id `0` is kept.
- Tie for the same employee: the id does not change.
- The first task is the longest: `ans` is set on the first iteration because `dur > 0`.
- `n` is unused by the algorithm; every id in `logs` is already in `[0, n-1]`.
