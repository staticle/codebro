We have `n` cities and `k` weeks. You start in city `0` on Monday of week `0`; each Monday you may fly along a directed edge `i -> j` with `flights[i][j] == 1` (or stay put), then spend the week collecting `days[j][week]` vacation days in the city you are in. Maximize the total. With `n, k <= 100`, enumerating city sequences is $n^k$ - astronomically large - and a greedy "go where the current week looks best" fails because a mediocre week can position you for excellent later ones.

## Approach

Dynamic programming over weeks. Let `f[t][j]` be the maximum vacation days obtainable after `t` weeks ending in city `j`. Initialize `f[0][0] = 0` and every other entry to negative infinity, since before any week only city `0` is reachable.

For week `t` and destination city `j`, the previous city was either `j` itself (stay) or some `i` with a flight `i -> j`:

```text
f[t][j] = days[j][t-1] + max(
    f[t-1][j],
    max over i with flights[i][j] == 1 of f[t-1][i]
)
```

The reference loops over `j`, seeds the best predecessor with `f[t-1][j]` (staying is always allowed, even though `flights[j][j] == 0`), scans all `i` and keeps the maximum over incoming flights, then adds `days[j][t-1]`. The answer is `max(f[k][j])` over final cities, because the trip places no restriction on where you end.

```text
f[0][j] = -inf for all j; f[0][0] = 0
for t in 1..k:
    for j in 0..n-1:
        best = f[t-1][j]                  # stay in j
        for i in 0..n-1:
            if flights[i][j]: best = max(best, f[t-1][i])
        f[t][j] = best + days[j][t-1]
return max(f[k])
```

The invariant is that `f[t][j]` is exactly the best total over all valid schedules of `t` weeks that finish in `j`. It holds by induction on `t`: every schedule of `t` weeks ending in `j` consists of a schedule of `t-1` weeks ending in some `i` that can reach `j` (or in `j` itself), followed by week `t` in `j`, and the recurrence takes the best such predecessor. Conversely, every choice the recurrence considers corresponds to a realizable schedule. Taking the maximum over the last city therefore gives the global optimum.

## Complexity

- **Time:** $O(k \cdot n^2)$ - `k` weeks times `n` destinations times `n` predecessor cities.
- **Space:** $O(k \cdot n)$ for the table; it reduces to $O(n)$ by keeping only the previous row.

## Edge cases

- No outgoing flights: only city `0` is reachable, and the answer is the sum of `days[0][t]` over all weeks.
- `k = 1`: you may still fly from city `0` before the single week, so the answer is the best `days[j][0]` over city `0` and its direct destinations.
- Unreachable cities keep the negative-infinity sentinel and can never win.
- Zero vacation days everywhere: the answer is `0`, which is also the guaranteed minimum since city `0` is always reachable.
- A city with `days[j][t] = 7`: it is optimal to be there that week unless a future week is even better.
