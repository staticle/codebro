Assign each of `n` workers a distinct bike out of `m` available ones (`n <= m <= 10`) to minimize the total Manhattan distance. This is a minimum-cost assignment, and the naive trap is greedily giving each worker their nearest free bike - a locally cheap choice can force a much worse one later. Trying all injections is correct but grows factorially, while the small bound on `m` invites a bitmask DP.

## The key observation

The only thing that matters after assigning the first `i` workers is which set of bikes was used, not the order in which they were handed out. A subset of at most 10 bikes has at most \(2^{10}\) possibilities, so we can memoize by `(workers assigned, bike mask)`.

## Approach

Let `f[i][mask]` be the minimum total distance when the first `i` workers use exactly the bikes in `mask`.

1. Set `f[0][0] = 0` and every other entry to infinity.
2. For each `i` from 1 to `n`, each mask, and each bike `k` in the mask:
3. Relax `f[i][mask]` with `f[i-1][mask without k] + dist(worker i-1, bike k)`.
4. Return the minimum over all masks in row `n`.

```text
f[0][0] = 0, all other f[0][mask] = infinity
for i in 1..n:
    for mask in 0..(1 << m) - 1:
        for k in 0..m-1:
            if mask has bit k:
                d = |wx[i-1] - bx[k]| + |wy[i-1] - by[k]|
                f[i][mask] = min(f[i][mask], f[i-1][mask ^ (1 << k)] + d)
return min over mask of f[n][mask]
```

The invariant is that `f[i][mask]` equals the minimum total distance over all ways to assign `i` distinct bikes from `mask` to the first `i` workers. For the last worker, any optimal assignment uses some bike `k` in `mask`, and removing it leaves an optimal assignment of the first `i-1` workers to the remaining bikes - otherwise a better remainder would improve the whole. Taking the minimum over all `k` therefore considers every injection exactly once, and the mask enforces distinctness. Rows with `popcount(mask) != i` stay infinite and cannot pollute the answer. Since any `n`-subset of bikes is allowed, the final answer is the minimum over all masks in row `n`.

## Complexity

- **Time:** \(O(n \cdot m \cdot 2^m)\) - for each worker row, each mask, each bike bit. At `n = m = 10` this is about \(10^5\) transitions.
- **Space:** \(O(n \cdot 2^m)\) for the table (a rolling row would reduce it to \(O(2^m)\), but the reference keeps the full table).

## Edge cases

- `n == m`: every bike is used, so only the full mask is finite in the last row.
- `n == 1`: the answer is the nearest bike's distance.
- `m > n`: many masks are possible, and the final minimum picks the best `n`-subset.
- Workers and bikes at the same coordinates: distance zero.
- Large coordinates: distances stay small integers, no overflow.
- Several workers equidistant from a bike: the DP explores both assignments rather than committing greedily.
