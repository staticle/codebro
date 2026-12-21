`n` courses form a DAG of prerequisites, course `i` takes `time[i]` months, and any number of courses may run at once. The minimum number of months to finish everything is neither the sum of the times nor the longest chain counted in edges: it is the longest chain weighted by durations. Simulating month by month, or enumerating topological orders, is the trap; the schedule can be computed exactly in one topological pass.

## The key observation

Because parallelism is unlimited, a course starts the moment its last prerequisite finishes. If `f[i]` is the earliest finish time of course `i`, then `f[i] = time[i] + max(f[p])` over prerequisites `p`, or just `time[i]` when it has none. The project ends when the last course ends, so the answer is `max(f)` - the critical path of the weighted DAG.

## Approach

- Build adjacency `g` and indegree `indeg` from each relation `[a, b]`, shifted to 0-based.
- Queue every course with indegree 0, set `f[i] = time[i]`, and seed `ans` with the largest such time.
- Pop `i`; for each successor `j`, relax `f[j] = max(f[j], f[i] + time[j])`, update `ans`, and decrement `indeg[j]`, enqueueing `j` when it reaches zero.
- Return `ans`. The queue order is a topological order, so a course is relaxed only after all of its prerequisites have their final values.

```text
g, indeg from relations (a-1 -> b-1)
q = courses with indeg == 0
for i in q: f[i] = time[i], ans = max(ans, f[i])
while q not empty:
    i = q.pop()
    for j in g[i]:
        f[j] = max(f[j], f[i] + time[j])
        ans = max(ans, f[j])
        if --indeg[j] == 0: q.push(j)
return ans
```

When course `j` enters the queue its indegree is zero, meaning every prerequisite was popped and relaxed its final value. By induction along the topological order, `f[j]` equals the earliest possible finish time: `j` can start only after all prerequisites, the latest of them fixes the start, and the recurrence takes exactly that maximum. Any valid schedule must also wait for every prerequisite, so no schedule can finish `j` earlier, and the maximum over all courses is the true makespan. The graph is guaranteed acyclic, so every course is eventually queued.

## Complexity

- **Time:** `O(n + m)` with `m = relations.length` - each course and edge is processed once.
- **Space:** `O(n + m)` for the adjacency list, indegree array, `f`, and the queue.

## Edge cases

- No relations: every course starts at month 0 and the answer is `max(time)`.
- A single course: the answer is its own time.
- A chain: the answer is the sum of all times, up to `5 * 10^8`, which still fits a signed 32-bit integer but is close to the limit.
- Several sources start in parallel; the queue seeds them all at 0.
- Disconnected components: `ans` takes the maximum over all of them.
