Split `nums` into `k` subsets of equal size `m = n / k`, with no repeated value inside a subset, minimizing the sum of each subset's `max - min`. Since `n <= 16`, the state space is small, but the number of set partitions is enormous, and the naive traps are greedily grouping sorted neighbours (groups compete for the same values) and forgetting the distinctness constraint, which can make the task impossible. Example: `[5,3,3,6,3,3]` with `k = 3` has four 3s but only three groups, so the answer is `-1`.

## The key observation

A group's incompatibility depends only on its minimum and maximum, and a group is just a set of `m` distinct values. So we can score every possible group once, then choose `k` disjoint groups covering all positions - a subset DP.

## Approach

Let `m = n / k`.

1. Precompute `g[mask]` for every mask with exactly `m` bits: collect the values at set positions; if they are all distinct, `g[mask] = max - min`, otherwise leave it as `-1`.
2. Run a DP over masks of filled positions: `f[0] = 0`, everything else infinity.
3. For each reachable mask `i`, build `avail`: the unfilled positions, restricted to the first occurrence of each distinct remaining value.
4. Enumerate every nonempty submask `j` of `avail`. If `g[j]` is valid, relax `f[i | j] = min(f[i | j], f[i] + g[j])`.
5. Return `f[(1 << n) - 1]`, or `-1` if it is still infinite.

```text
m = n / k
for mask with popcount(m):
    if values in mask are distinct:
        g[mask] = max value in mask - min value in mask
f[0] = 0, f[others] = infinity
for i in 0 .. 2^n - 1:
    if f[i] == infinity: continue
    avail = first occurrence of each distinct value not in i
    if popcount(avail) < m: continue
    for j = submasks of avail:
        if g[j] >= 0:
            f[i | j] = min(f[i | j], f[i] + g[j])
return f[2^n - 1] or -1
```

Restricting `avail` to first occurrences is the reference's pruning: two positions holding the same value produce groups with identical incompatibility, so only one representative per value is needed. Every distinct-value set still has exactly one representative submask, so no candidate group is lost.

The invariant is that `f[i]` is the minimum total incompatibility over all ways to partition exactly the positions in `i` into valid groups. It holds trivially for the empty mask. Each transition adds one valid group disjoint from `i`, so every path describes a legal partition, and every legal partition can be built group by group in some order, so the DP reaches its optimum. If the final mask is unreachable, no valid distribution exists.

## Complexity

- **Time:** `O(2^n * n + 3^n)` - precomputing group costs scans every mask, and enumerating submasks of `avail` is bounded by the `3^n` submask total; `n <= 16` keeps this practical.
- **Space:** `O(2^n)` for `g` and `f`.

## Edge cases

- `m = 1` (`k == n`): every singleton group is valid with cost 0, answer 0.
- `k == 1`: one group must hold everything; `-1` if any duplicate exists, else `max - min`.
- A value occurring more than `k` times: impossible by pigeonhole, the DP returns `-1`.
- All values distinct: always feasible.
- `n == k`: handled by the singleton case.
