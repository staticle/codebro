Score exactly `n` points, where a streak earns `1`, `2`, `3`, ... and a skip resets it, counting skipped days too. `n` can be `10^5`. The greedy trap is to always take the longest streak that fits: for `n = 12` that gives a 4-day streak (10 points) plus two 1-day streaks with skips - 8 days - while two 3-day streaks (6 + 6) need only 7. A BFS over `(score, current streak)` states also works but is heavier; a one-dimensional DP over the score is enough.

## The key observation

Any schedule is a sequence of streaks separated by skips. A streak of `j` days earns the triangular number `s_j = j(j+1)/2` points and costs `j` days; every streak after the first additionally costs one skip day. So the answer is the minimum over all streak sequences whose triangular numbers sum to `n` of `sum(j_t) + (number of streaks - 1)`.

## Approach

Define `f[i]` as the minimum days to score exactly `i`, charging a skip before each streak, with `f[0] = -1` to cancel the fictitious skip before the first streak:

$f[i] = \min_{j \ge 1,\ j(j+1)/2 \le i} \left( f\left[i - \tfrac{j(j+1)}{2}\right] + j + 1 \right)$

The reference precomputes `f` for all `i <= 10^5` once (a static table), and `minDays(n)` just returns `f[n]`.

```text
f[0] = -1
for i in 1..MX:
    f[i] = infinity
    j = 1
    while j*(j+1)/2 <= i:
        s = j*(j+1)/2
        f[i] = min(f[i], f[i-s] + j + 1)
        j += 1
return f[n]
```

Take the last streak of an optimal schedule for `i`: it has some length `j`, earns `s_j`, and is preceded by a skip (or by nothing when it is the only streak). Removing it leaves an optimal schedule for `i - s_j` - otherwise replacing that prefix would improve the whole schedule - so `f[i] <= f[i - s_j] + j + 1`. Conversely every choice of `j` yields a realizable schedule, so the minimum is exact; the `-1` base makes the first streak cost only its `j` days. Induction on `i` proves the table.

## Complexity

- **Time:** `O(N sqrt N)` to precompute up to `N = 10^5` (about `4.5 * 10^7` inner steps), then `O(1)` per query.
- **Space:** `O(N)` for the table.

## Edge cases

- `n = 1`: one day, `f[1] = 1`.
- `n = 2`: `1 + skip + 1` is 3 days; a 2-day streak would overshoot.
- `n = 3`: one 2-day streak, 2 days.
- `n` triangular (`6`, `10`): the whole streak fits, `j` days.
- `n = 9`: `6 + skip + 3` = 6 days.
- `n = 12`: `6 + skip + 6` = 7 days, beating the greedy 8.
