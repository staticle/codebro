A tourist spends exactly `k` days in one of `n` fully connected cities. Each day they either stay and earn `stayScore[day][city]`, or move to another city and earn `travelScore[from][to]`. We want the maximum total. Both $n$ and $k$ reach 200, so the trap is greediness: taking the best move for today can strand the tourist in a city with poor future rewards. Enumerating itineraries is $n^k$, hopeless.

## The key observation

The only thing that matters for the future is the current day and the current city; everything before is summarized by the best score achievable there. Since every city is reachable from every other, the transition is simply "for each destination, take the best over all previous cities", which gives a clean DP.

## Approach

Let `f[d][j]` be the maximum points after `d` days ending in city `j`. All cities are valid starting points, so `f[0][j] = 0`. For each day `d` from 1 to `k` and each destination `j`, maximize over the previous city `h`: `f[d-1][h] + stayScore[d-1][j]` when `h == j`, otherwise `f[d-1][h] + travelScore[h][j]`. The answer is the best value in the last row.

```text
f[0][j] = 0 for all j
for d in 1..k:
    for j in 0..n-1:
        f[d][j] = -infinity
        for h in 0..n-1:
            gain = stayScore[d-1][j] if h == j else travelScore[h][j]
            f[d][j] = max(f[d][j], f[d-1][h] + gain)
return max(f[k])
```

The invariant is that `f[d][j]` is the maximum over all valid itineraries of `d` days ending at `j`. For `d = 0` any starting city is allowed and no points are earned. For the step, the last day starts from some city `h`, and the tourist either stays (`h == j`) or travels (`h != j`); the transition tries every `h` with exactly the reward that choice earns. By induction the prefix value is optimal, so the maximum is the optimal value for `d` days. Taking the maximum over ending cities removes the final free choice.

## Complexity

- **Time:** `O(k n^2)` - about $8 \cdot 10^6$ transitions at the limits.
- **Space:** `O(k n)` for the table, reducible to `O(n)` by keeping only the previous row.

## Edge cases

- `k = 1`: the tourist may start anywhere, so the best stay score or a single travel score wins.
- `n = 1`: only staying is possible; the answer is the sum of `stayScore` over the days.
- The diagonal of `travelScore` is zero, but it is never used for staying, because the `h == j` branch takes `stayScore`.
- Exactly `k` days must be spent, and every action earns a non-negative reward, so the DP never needs a "skip a day" option.
