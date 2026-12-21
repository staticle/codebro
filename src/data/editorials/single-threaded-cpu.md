A single-threaded CPU has a queue of tasks; task $i$ becomes available at time `enqueueTime_i` and occupies the CPU for `processingTime_i`. Whenever the CPU picks work, it takes the available task with the shortest processing time, breaking ties by smallest index, and a started task runs to completion. Return the order in which the tasks run.

With up to $10^5$ tasks and times up to $10^9$, the naive trap is to scan all available tasks at every scheduling decision, which is quadratic, or to sort by enqueue time alone and ignore later arrivals.

## Approach

Keep the tasks as triples `(enqueue, processing, index)` sorted by enqueue time, a min-heap ordered by `(processing, index)`, a pointer into the sorted list, and the current time `t`.

1. If the heap is empty, nothing can run yet: jump `t` forward to the next task's enqueue time.
2. Push every task whose enqueue time is `<= t` into the heap.
3. Pop the heap top, append its index to the answer, and advance `t` by its processing time.
4. Repeat until the heap is empty and every task has been pushed.

Sorting the triples by enqueue time is what makes step 2 a single sweep: each task enters the heap once and leaves once.

```text
ts = [(enqueue_i, processing_i, i)] sorted by enqueue
heap = min-heap by (processing, index)
ans = []; i = 0; t = 0
while heap not empty or i < n:
    if heap is empty:
        t = max(t, ts[i].enqueue)
    while i < n and ts[i].enqueue <= t:
        push (ts[i].processing, ts[i].index); i += 1
    p, j = pop heap
    ans.append(j)
    t += p
return ans
```

At every iteration the heap holds exactly the tasks that have been released and not yet run, and `t` is the time at which the CPU becomes free. The CPU's rule selects precisely the heap minimum, because the heap orders by processing time then index. When the heap is empty, no released task exists, so advancing `t` to the next release loses nothing. By induction over the iterations, the appended indices are exactly the CPU's choices in order, and the loop ends after all $n$ tasks are appended.

## Complexity

- **Time:** $O(n \log n)$ - sorting the triples, then one heap push and one heap pop per task.
- **Space:** $O(n)$ for the triples, the heap and the answer.

## Edge cases

- All tasks released at the same time: the heap decides purely by processing time and index.
- Idle gaps: `t` jumps to the next release; without the jump the simulation would stall.
- Ties in processing time: the smaller index is popped first.
- A single task: it is pushed and returned immediately.
- Completion times can reach $10^{14}$ ($10^5 \cdot 10^9$), so `t` needs a 64-bit integer in fixed-width languages.
- The enqueue sort must carry the original index, otherwise the tie-break cannot be reconstructed.
