Each task is a pair `[s_i, t_i]`: it starts at time `s_i` and runs for `t_i` units. Return the earliest moment at which at least one task has finished. Sizes are tiny (`tasks.length <= 100`, times up to 100), so almost anything runs - the point is picking the right one-line observation instead of machinery. The naive traps are simulating a timeline event by event, or sorting tasks by start time and inspecting them in order; both miss that the tasks never interact.

## The key observation

Tasks are completely independent: starting one does not affect any other, so the finish time of task `i` is simply `s_i + t_i`, known without looking at the other tasks. "At least one task finished at time `T`" is the same as "some task finishes at time `T` or earlier".

## Approach

Compute the completion time of every task and take the minimum. There is nothing to coordinate - no scheduling, no merging of intervals, no dependency graph.

```text
ans = +infinity
for (s, t) in tasks:
    ans = min(ans, s + t)
return ans
```

Correctness follows from independence. For each task `i`, the statement "task `i` is finished at time `s_i + t_i`" is true by definition of its duration, and no other task can finish it earlier or later - its finish time is fixed. So the earliest time any task is finished is the minimum of `s_i + t_i` over all tasks, which is exactly what the loop computes: the running minimum after processing every task is the smallest completion time among all tasks. Since `tasks` is non-empty, the minimum is attained by a real task, and that task's finish time is achievable - the bound is tight from both sides. Sorting by `s` is not needed: start order says nothing about completion order, because a later start with a short duration can finish before an earlier start with a long one (`[[100,100],[1,1]]` finishes at time 2).

## Complexity

- **Time:** $O(m)$ for `m` tasks - one pass.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- All tasks identical: the minimum is `s + t` of any of them.
- One task: its own completion time.
- A task that starts late but runs briefly finishing before an early long task - start order is irrelevant.
- Times up to 100 with up to 100 tasks: max completion 200, no overflow concerns.
- Ties among completion times: any of the tied tasks witnesses the same earliest time.