Split `time` into at most `m` contiguous days in order; a day costs its total minus its largest problem, because at most one lifeline per day is used optimally on the biggest problem; minimize the maximum day cost. Enumerating partitions is exponential, and a plain greedy without a budget is not obviously optimal. Binary search on the answer turns it into a linear feasibility question.

## The key observation

For a fixed budget `T`, a set of problems fits in one day iff `sum - max <= T`, and this predicate is monotone in `T`: raising the budget never hurts. So the answer is the smallest `T` for which a greedy scan uses at most `m` days. Greedy is optimal for that check because packing a day as long as possible can only help later days.

## Approach

`check(T)`: accumulate `s` and `mx` for the current day; when `s - mx > T`, close the day and start a new one with the current problem. Feasible iff the day count is at most `m`. Binary search `T` over `[0, sum(time))`.

```text
check(T):
    s = mx = 0, days = 1
    for x in time:
        s += x; mx = max(mx, x)
        if s - mx > T:
            days += 1
            s = mx = x
    return days <= m

binary search the smallest T in [0, sum(time)) with check(T)
```

For correctness of the check, after processing each problem the greedy has the minimum number of days for that prefix. If a day is feasible but adding the next problem is not, any valid partition must end this day no later than here; extending it to the greedy boundary removes a prefix from the next day, and removing a prefix never increases `sum - max` (if the removed prefix holds the maximum, the removed sum is at least it; otherwise the cost drops by the removed sum). By induction the greedy day count is minimal, so `check` is exact. Monotonicity then makes the binary search return the true minimum. The range is `[0, sum(time))`: `check(sum)` is trivially true, and the answer is always strictly smaller because the largest problem on a day is free.

## Complexity

- **Time:** $O(n \log S)$ where $S = \sum time$ (at most $10^9$, about 30 iterations), each check linear.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `m >= n`: one problem per day, each free -> `0`.
- `m = 1`: `sum - max`.
- Answer `0` is possible only when `m >= n`, since a day with two or more problems costs at least `1`.
- Single problem: `0`.
- All times equal: each extra problem on a day costs its full time.
- A budget exactly equal to a day's `s - mx` is feasible, because the comparison is strict `>`.
