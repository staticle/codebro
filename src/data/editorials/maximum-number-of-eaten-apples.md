Every day `i` a tree grows `apples[i]` apples that rot on day `i + days[i]` (so they are edible through day `i + days[i] - 1`), and you may eat at most one apple per day, even after the first `n` days. Maximize the number eaten. The naive trap is eating whatever is available - newest or arbitrary - which wastes short-lived apples while longer-lived ones could have waited; simulating apple by apple is also unnecessary when a whole batch shares one expiry date. What matters is that the only deadline is rot: always eat the apple that expires soonest.

## Approach

Maintain a min-heap of `(lastEdibleDay, count)` batches. Walk day `i` from 0 while `i < n` or the heap is non-empty:

1. If `i < n` and `apples[i] > 0`, push `(i + days[i] - 1, apples[i])`.
2. Pop every batch whose last day is before `i` - those apples are already rotten.
3. If the heap is non-empty, pop the earliest-expiring batch, eat one apple, and push it back with one fewer if any remain and its last day is after today (leftovers would rot before tomorrow).
4. Increment the day.

```text
eatenApples(apples, days):
    heap = min-heap of (lastDay, count)
    i = 0
    ans = 0
    while i < n or heap not empty:
        if i < n and apples[i] > 0:
            push(i + days[i] - 1, apples[i])
        while heap not empty and heap.min.lastDay < i:
            pop()
        if heap not empty:
            (lastDay, count) = pop()
            ans += 1
            if count > 1 and lastDay > i:
                push(lastDay, count - 1)
        i += 1
    return ans
```

Exchange argument: suppose a schedule eats a later-expiring apple today while an earlier-expiring one is available. If the earlier one is eaten later, swap the two days - the earlier apple is still fresh today, and the later one is still fresh on the later day, so the schedule stays feasible with the same total. If it is never eaten, replace today's apple with it. So some optimal schedule always eats the earliest-expiring available apple, which is exactly what the heap does. The heap contains precisely the edible apples, and eating on every possible day is never worse than skipping - an eaten apple costs nothing. Hence the simulation's count is optimal.

## Complexity

- **Time:** `O(D log n)` where `D` is the number of simulated days, at most `n + max(days)` (about `4 * 10^4`); each day does one push and one pop/push.
- **Space:** `O(n)` for the heap - at most one batch per day of input.

## Edge cases

- `apples[i] == 0` (with `days[i] == 0`): nothing to push.
- A batch that rots before any apple is eaten is discarded in step 2.
- Eating continues after day `n` while a heap remains - apples grown late can outlive the input.
- When the popped batch's last day is today, the rest is dropped: it would rot before tomorrow.
- Several batches with the same expiry are separate heap entries; the earliest is always popped first.
