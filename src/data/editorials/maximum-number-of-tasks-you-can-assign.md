Assign tasks to workers - each worker at most one task, each task at most one worker - where a worker can do a task if their strength is at least its requirement, and up to `pills` workers may each receive one pill worth `+strength`. Maximize completed tasks. Both arrays reach $5 \times 10^4$, so subset DP or flow is out, and the naive trap is a direct greedy: a pill should not always go to the strongest worker nor to the weakest. The saving structure is monotonicity: feasibility is monotone in `x`, so the answer can be binary searched.

## The key observation

For a fixed `x`, it is enough to consider the `x` easiest tasks and the `x` strongest workers: swapping in an easier task or a stronger worker cannot hurt. What remains is a greedy check over the sorted arrays.

## Approach

For `check(x)`, process the `x` strongest workers from weakest to strongest, with a deque of not-yet-assigned tasks. Before each worker, push every task (from the `x` easiest, in increasing order) that is at most `worker + strength` - the tasks this worker could do with a pill - so the deque stays sorted. Then:

- if the deque is empty, nothing is affordable even with a pill: fail;
- if the smallest task fits without a pill, take it - the pill is saved for later;
- otherwise, if pills remain, spend one on the largest task; else fail.

```text
tasks.sort(); workers.sort()
check(x):
    q = empty deque; i = 0; p = pills
    for j in m - x .. m - 1:
        while i < x and tasks[i] <= workers[j] + strength:
            q.push_back(tasks[i]); i += 1
        if q is empty: return false
        if q.front() <= workers[j]:
            q.pop_front()             # no pill needed
        else if p == 0:
            return false
        else:
            p -= 1
            q.pop_back()              # pill the hardest
    return true

lo, hi = 0, min(n, m)
while lo < hi:
    mid = (lo + hi + 1) // 2
    if check(mid): lo = mid
    else: hi = mid - 1
return lo
```

In `check` there are exactly `x` tasks and `x` workers, so a complete assignment uses all of both. If the smallest available task fits the current worker without a pill, give it: a feasible assignment can be rearranged so this worker takes it, and a pill freed here can go to the later worker that takes the task this one would have had - later workers are at least as strong. If the smallest available task does not fit, nothing available does without a pill, so a pill must be used, and spending it on the largest available task is optimal: that task is the hardest to place later, while any worker able to do it could also do an easier one. By induction the greedy succeeds whenever an assignment exists, and it only reports success after building one.

## Complexity

- **Time:** `O(n log n + m log m + (n + m) log min(n, m))` - sorting, then `O(n + m)` per check across `O(log min(n, m))` checks.
- **Space:** `O(n + m)` for the deque and the sorted arrays.

## Edge cases

- `pills = 0`: the check reduces to plain matching.
- `strength = 0`: the pill never helps, and the greedy never uses it, since pushed tasks already fit.
- More tasks than workers, or the reverse: the search is capped at `hi = min(n, m)`.
- Strengths up to $10^9$: `tasks[i] <= workers[j] + strength` stays within $2 \times 10^9$, which fits a signed 32-bit int.
