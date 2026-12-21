`n` cities, weighted undirected highways, and a trip that crosses exactly `k` highways while visiting each city at most once; maximize the total toll, or return `-1`. Two constraints decide the solution. First, `k` highways visit `k + 1` distinct cities, so `k >= n` is immediately impossible. Second, `n <= 15`, the classic signal for a bitmask DP over subsets: `2^15 * 15` states is tiny. The naive traps are a plain DFS over walks, which revisits cities and blows up with `k`, and initializing the answer to 0, which would report an impossible trip as cost 0 - it must start at `-1`, while a real trip with zero tolls still returns 0.

## Approach

Let `f[mask][j]` be the maximum toll of a path that visits exactly the cities of `mask` and ends at `j`. Seed every singleton with 0. Process masks in increasing order: to end at `j`, the previous city `h` is a neighbor of `j` already in `mask`, and the path before the last edge is `mask` without `j`, ending at `h`. Take the best over all such `h`. Whenever `mask` has `k + 1` cities, `f[mask][j]` is a full candidate.

```text
if k >= n: return -1
g = adjacency list of (neighbor, toll)
f[mask][j] = -infinity
for i in 0..n-1: f[1 << i][i] = 0

ans = -1
for mask in 0..(1 << n) - 1:
    for j in 0..n-1:
        if j in mask:
            for (h, toll) in g[j] with h in mask:
                f[mask][j] = max(f[mask][j], f[mask ^ (1 << j)][h] + toll)
        if popcount(mask) == k + 1:
            ans = max(ans, f[mask][j])
return ans
```

The invariant is that `f[mask][j]` is the best toll over simple paths with vertex set exactly `mask` ending at `j`, or `-infinity` if none exists. It holds by induction on `popcount(mask)`: the base is a one-city path of cost 0, and every path ending at `j` is a shorter path ending at a neighbor `h` plus the edge `h-j`, which is exactly the transition, while every transition appends a new city and stays simple. A trip crossing `k` highways has exactly `k + 1` cities, so scanning those masks covers all trips, and `-1` remains only when no such state is reachable.

## Complexity

- **Time:** `O(2^n * (n + m))` where `m = highways.length` - each state relaxes the adjacency of its endpoint (equivalently `O(2^n * n^2)`).
- **Space:** `O(2^n * n)` for the DP table.

## Edge cases

- `k >= n`: no return is ever made, answer `-1` (checked up front, which also skips the DP).
- Disconnected graph, or no component with `k + 1` cities: the answer stays `-1`.
- Zero-toll highways: a reachable trip costs 0, which is different from `-1`; the `-infinity` sentinel keeps them apart.
- `k = 1`: the best single highway.
- A long chain with a huge edge in the middle: the visited constraint may force a cheaper route.
- `n = 2` with one highway and `k = 1`: the toll of that highway.
- No self-loops and no duplicate highways are guaranteed, so the adjacency list has no special cases.
