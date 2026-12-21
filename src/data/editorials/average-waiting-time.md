One chef serves customers in arrival order, one order at a time. A customer's waiting time is the moment their order finishes minus their arrival. The naive trap is simulating the clock minute by minute: with arrivals and cooking times up to `10^4` and `10^5` customers the timeline reaches `10^9`, far too many steps. The only state that matters is when the chef becomes free.

## Approach

Keep `t`, the time the chef is free, and a running total of waiting times. For each customer `(a, b)` in order, the chef starts at `max(t, a)` - either immediately on arrival or when the previous order ends - and finishes at that start plus `b`. The customer waited `finish - a`. Add it and update `t`.

```text
averageWaitingTime(customers):
    t = 0
    total = 0
    for (a, b) in customers:
        t = max(t, a) + b
        total += t - a
    return total / customers.length
```

By induction, before customer `i` is processed `t` is the finish time of customer `i-1` (0 for the first). The chef cannot start before the customer arrives and cannot start before freeing up, so `max(t, a)` is exactly the start time, and `t + b` the finish. The waiting time is finish minus arrival by definition. Since the input order is fixed, there is no scheduling choice to make - the simulation computes the unique schedule exactly, and averaging is a final division. Skipping idle gaps is the whole speedup: no minute is ever visited.

## Complexity

- **Time:** `O(n)` - one constant-time step per customer.
- **Space:** `O(1)` - two scalars beyond the input.

## Edge cases

- Idle gaps: when `a > t`, the chef waits and `t` resets to `a + b`.
- Several customers arriving at once: they are served back to back, each waiting on the previous.
- One customer: the answer is just their cooking time.
- Long queues with early arrivals: totals reach about `10^{14}`, so accumulate in 64-bit (the Java reference uses `double`; Python integers are unbounded).
- The result is a floating average, and the judge accepts `10^{-5}` error.
