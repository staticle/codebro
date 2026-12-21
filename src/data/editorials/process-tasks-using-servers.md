Tasks arrive one per second: task $j$ becomes available at second $j$ and needs `tasks[j]` seconds of work. Servers have weights, and a task must go to the free server with the smallest weight, breaking ties by smallest index. If no server is free, the task waits in a queue and is served by the first server that becomes available. With up to $2 \cdot 10^5$ servers and tasks, the naive simulation - scanning all servers for every task - is quadratic; the reference keeps two priority queues instead.

## Approach

One min-heap holds idle servers as `(weight, index)`. A second min-heap holds busy servers as `(finishTime, weight, index)`, so the earliest finish is on top, with weight and index as tie-breakers. For each task `j` with duration `t`:

1. Release every busy server whose finish time is at most `j` into the idle heap - at second `j` those servers are free.
2. If the idle heap is non-empty, pop its smallest `(weight, index)` server, record its index, and push `(j + t, weight, index)` onto the busy heap.
3. Otherwise every server is busy: pop the busy heap's top server, record its index, and push it back with its finish time increased by `t`.

```text
idle = min-heap of (weight, index) for every server
busy = empty min-heap of (finish, weight, index)
ans = []
for j, t in enumerate(tasks):
    while busy and busy.top.finish <= j:
        (_, w, i) = busy.pop()
        idle.push((w, i))
    if idle:
        (w, i) = idle.pop()
        busy.push((j + t, w, i))
    else:
        (finish, w, i) = busy.pop()
        busy.push((finish + t, w, i))
    ans.append(i)
return ans
```

The release loop restores exactly the servers that are free at second `j`, so when the idle heap is non-empty its top is precisely the server the rule demands. When it is empty, every server is busy and task `j` is at the front of the queue (tasks are handled in arrival order); the next free server is the one with the smallest finish time, which the busy heap exposes, and weight and index break ties exactly as the rule requires. Charging the task to that server by adding `t` to its finish time is equivalent to the queue assigning it the moment the server is released. Each task is assigned exactly once, and the recorded indices follow the chronological assignment.

## Complexity

- **Time:** $O((n + m) \log n)$ where $n$ is the number of servers and $m$ the number of tasks - each task causes a constant number of heap operations, and each server moves between heaps a constant number of times per assignment.
- **Space:** $O(n + m)$ for the two heaps and the answer.

## Edge cases

- A single server: every task is charged to it, and finish times simply accumulate.
- Ties in weight: the index tie-breaker picks the lower one.
- Tasks arriving while all servers are busy: the waiting branch extends the earliest finish.
- Servers freeing exactly at second `j`: released before the assignment, so they participate in the normal choice.
- Many short tasks and many servers: the idle heap handles every task without ever entering the waiting branch.
