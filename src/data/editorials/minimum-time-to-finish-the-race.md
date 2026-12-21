Each tire's $x$-th successive lap takes $f_i \cdot r_i^{x-1}$ seconds, tires are unlimited, and after any lap you may switch tire for a `changeTime` penalty. Given `numLaps` laps, minimize the total. With up to $10^5$ tires and $1000$ laps, trying tire sequences is hopeless. The naive traps are a shortest path over (lap, tire) states - up to $10^8$ of them - or a DP that lets a run of laps on one tire grow without bound.

## The key observation

Between changes the laps form a run on one tire. For a run of length $j$ the best cost is $cost[j] = \min_i \sum_{x=1}^{j} f_i r_i^{x-1}$, independent of where the run appears. A tire's lap times grow by factor $r_i \ge 2$, so once a lap costs more than $changeTime + f_i$ it is cheaper to pay the change and restart the tire than to continue: no optimal run contains such a lap. Since $f_i \ge 1$ and $changeTime \le 10^5$, and $2^{17} > 10^5$, at most 17 laps per run ever matter - which is why the reference allocates 18 slots.

## Approach

First compute `cost[j]` for $j = 1 \ldots 17$. For each tire, accumulate lap times $t = f, fr, fr^2, \dots$ into a running sum while $t \le changeTime + f$, taking the minimum with the current `cost[j]`. Then DP over laps: `dp[i]` is the minimum time for the first $i$ laps. The last run has some length $j$, so `dp[i] = min(dp[i-j] + cost[j]) + changeTime`. Seeding `dp[0] = -changeTime` makes that `+ changeTime` cancel before the very first run, since no change is paid at the start.

```text
cost[1..17] = infinity
for (f, r) in tires:
    s = 0
    t = f
    i = 1
    while t <= changeTime + f:
        s += t
        cost[i] = min(cost[i], s)
        t *= r
        i += 1

dp[0] = -changeTime
for i in 1..numLaps:
    dp[i] = infinity
    for j in 1..min(17, i):
        dp[i] = min(dp[i], dp[i - j] + cost[j])
    dp[i] += changeTime
return dp[numLaps]
```

Correctness: `cost[j]` is exact because a run of $j$ laps uses one tire and the inner loop evaluates every tire's prefix sum. Any schedule splits at changes into runs, and the DP considers every split through the last run's length, charging `changeTime` once per run after the first. By induction on $i$, `dp[i]` is the minimum over all run partitions of the first $i$ laps.

## Complexity

- **Time:** $O(T \cdot 17 + numLaps \cdot 17)$ - each tire contributes at most 17 laps, and each lap tries at most 17 run lengths.
- **Space:** $O(numLaps + 17)$ - the DP table and the run-cost table.

## Edge cases

- `numLaps = 1`: `dp[1] = cost[1]`, the fastest single lap.
- One tire: the DP still decides whether paying `changeTime` to restart the same tire beats continuing.
- Huge growth ratio, e.g. $r = 10^5$: only one or two laps per run fit under `changeTime + f`, higher `cost[j]` stay infinite - harmless, since `cost[1]` is always finite.
- Tiny `changeTime`: the DP switches tires almost every lap.
- Large `r` with small `f`: lap times explode quickly, the while loop stops early, and higher `cost[j]` stay infinite - harmless, since `j = 1` is always available.
- The 17-lap cap is a bound, not a guess: any run needing more would be improved by inserting a change.
