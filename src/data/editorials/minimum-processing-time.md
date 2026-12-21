Each processor has four cores and there are four tasks per processor, so the four tasks assigned to a processor run in parallel: that processor finishes at its availability time plus the longest task it got, not the sum. The traps are adding the four tasks sequentially and pairing the longest tasks with the latest processors; both look natural and both are wrong. `n` is up to 25000, so the assignment must be sorted-greedy rather than searched.

## The key observation

Only the maximum task per processor matters. With processors available at `a1 <= a2 <= ...` and groups whose maxima are `M1, ..., Mn`, the finish time is `max(ap + Mp)`. For `ap <= aq` and `Mp <= Mq`, swapping the groups gives `max(ap + Mq, aq + Mp) <= aq + Mq = max(ap + Mp, aq + Mq)`, so an optimal assignment pairs increasing availability with decreasing group maxima. The smallest possible `p`-th largest maximum is the `(4(p-1)+1)`-th largest task, achieved by giving each processor the four largest tasks still unassigned.

## Approach

- Sort `processorTime` ascending and `tasks` ascending.
- Walk processors from the earliest; keep `i` at the end of the unassigned tasks.
- For each processor, assign it tasks `i-3 .. i`, record `t + tasks[i]` as a candidate answer, then set `i -= 4`.
- Return the maximum candidate.

```text
sort processorTime
sort tasks
ans = 0
i = len(tasks) - 1
for t in processorTime:
    ans = max(ans, t + tasks[i])
    i -= 4
return ans
```

Processor `p` receives the four largest remaining tasks, so its finish time is `a_p + T[4(p-1)+1]` with tasks indexed from largest. Lower bound: the top `4(p-1)+1` tasks cannot fit in fewer than `p` groups, so at least `p` groups have maximum at least `T[4(p-1)+1]`; after the exchange argument above, that gives `max >= a_p + T[4(p-1)+1]` for every `p`. The greedy assignment attains each of these bounds simultaneously, so the maximum over the candidates is exactly the optimum.

## Complexity

- **Time:** `O(n log n + m log m)` - two sorts, then a linear pass.
- **Space:** `O(1)` beyond the sorts.

## Edge cases

- One processor: the answer is its availability plus the longest of all tasks.
- All processors available at time `0`: the answer is just the longest task.
- Ties in availability or task length: any pairing of equal values gives the same result.
- Large values: sums reach about `2 * 10^9`, so 32-bit signed arithmetic is already tight; 64-bit is safer.
