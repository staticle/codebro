The jobs must be done in their given order, split into exactly `d` days, with at least one job per day. A day's difficulty is the maximum among its jobs, and we minimize the sum over days. Two constraints drive everything: the order is fixed, so a schedule is just a partition of the array into `d` contiguous nonempty groups, and the answer may not exist at all when `n < d`. The naive traps are greedy balancing of the maxima - which fails, since a locally smaller day can force a much larger one later - and forgetting the impossible case, which must return `-1`.

## Approach

Dynamic programming over prefixes. Let `f[i][j]` be the minimum total difficulty for the first `i` jobs using exactly `j` days. The base is `f[0][0] = 0`; every other state starts at infinity.

For each `i` from 1 to `n` and `j` from 1 to `min(d, i)`, consider where the last day begins. If it covers jobs `k..i` (1-indexed), its cost is the maximum of `jobDifficulty[k-1 .. i-1]`, and the prefix `k-1` jobs must be scheduled in `j-1` days: `f[k-1][j-1]`. Minimizing over all `k` gives `f[i][j]`. Scanning `k` downward from `i` lets a running maximum accumulate the suffix maximum in constant time per step.

```text
f = (n+1) x (d+1) matrix filled with inf
f[0][0] = 0
for i in 1..n:
    for j in 1..min(d, i):
        mx = 0
        for k from i down to 1:
            mx = max(mx, jobDifficulty[k-1])
            f[i][j] = min(f[i][j], f[k-1][j-1] + mx)
return -1 if f[n][d] == inf else f[n][d]
```

The recurrence is exact by induction on `i`. Every valid schedule of the first `i` jobs in `j` days has a nonempty last day covering exactly some `k..i`, with cost equal to that range's maximum, and its prefix is a valid schedule of `k-1` jobs in `j-1` days. Conversely, any `k` together with an optimal prefix schedule forms a valid schedule. So the minimum over `k` is exactly `f[i][j]`. Restricting `j <= i` enforces that every day gets at least one job. When `n < d` no state `f[n][d]` is reachable, the sentinel remains, and the function returns `-1`.

## Complexity

- **Time:** `O(d n^2)` - for each of the `O(d n)` states the inner loop scans up to `i` split points.
- **Space:** `O(n d)` for the table; each state depends only on earlier rows, but the reference keeps the full table.

## Edge cases

- `n < d`: impossible, returns `-1`.
- `d = 1`: the answer is the maximum of the whole array.
- `d = n`: one job per day, the answer is the sum of all difficulties.
- Zero difficulties: allowed, so a day can cost 0.
- A single job with `d = 1`: returns that job's difficulty.
