Tasks must be done in the given order, one per day, and two tasks of the same type must be at least `space` full days apart - if a task finishes on day $d$, the next one of that type can run on day $d + space + 1$. The answer is the day the last task finishes. Simulating day by day with a cooldown queue works but costs $O(answer)$ time, and with `space` up to $10^5$ and $10^5$ tasks the answer can be around $10^{10}$ days - far too many to walk. Only the next allowed day per task type matters, and there are at most $n$ types.

## Approach

Keep a hash map `day[t]`: the earliest day on which task type `t` may run again. `ans` is the day of the most recently scheduled task (0 before any). For each task, first advance one day (`ans += 1`) because the task itself takes a day; then, if the cooldown forbids it, jump forward to `day[t]` (`ans = max(ans, day[t])`); after running it, record the next allowed day as `ans + space + 1`.

```text
day = empty map, default 0
ans = 0
for task in tasks:
    ans += 1
    ans = max(ans, day[task])
    day[task] = ans + space + 1
return ans
```

After each iteration `ans` is the earliest possible completion day of that task within the prefix, and `day[t]` is the earliest day the next task of type `t` may start. The induction is direct: the next task cannot start before the previous one finishes plus one (`ans += 1`), and cannot start before its own cooldown expires (`max` with `day[t]`), and both bounds are achievable simultaneously by taking the larger. Scheduling as early as possible never hurts later tasks - a delay only pushes everything after it later - so the greedy earliest schedule is optimal, and after the last task `ans` is the minimum number of days.

## Complexity

- **Time:** $O(n)$ - one pass, constant expected work per task.
- **Space:** $O(d)$ where $d$ is the number of distinct task types (at most $n$).

## Edge cases

- All task types distinct: no cooldown ever applies and the answer is `n`.
- All tasks the same: the answer is $n + (n-1) \cdot space$.
- `space = 1`: the same type can run every other day.
- Task ids up to $10^9$: they are only map keys, never array indices.
- The first task always runs on day 1.
