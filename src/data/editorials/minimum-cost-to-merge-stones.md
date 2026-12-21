Piles of stones lie in a row, and one move merges exactly `k` consecutive piles into a single pile, paying the total number of stones merged. Find the minimum total cost to end with one pile, or `-1` if it is impossible. With `n` at most 30 and `k` at most 30, exponential merge orders are out, but an interval DP is small enough. The naive traps are greedy - merging the `k` cheapest or smallest adjacent piles - which ignores the contiguity order and can be suboptimal, and a plain interval DP `f[i][j]` that forgets how many piles the interval currently represents.

## The key observation

Every merge lowers the pile count by exactly `k - 1`. Starting from `n` and ending at 1 requires `n - 1` to be a multiple of `k - 1`; otherwise return `-1`. When it holds, merging any `k` consecutive piles repeatedly always reaches one pile, so the instance is feasible. The cost, however, needs the pile count in the state: an interval can be merged into one pile only once it has exactly `k` piles.

## Approach

1. Compute prefix sums `s`.
2. Let `f[i][j][t]` be the minimum cost to reduce stones `i..j` to exactly `t` piles; initialize all to infinity and `f[i][i][1] = 0`.
3. For increasing length, for each interval `i..j`:
   - For `t = 1..k`, try every split `h`: `f[i][j][t] = min(f[i][h][1] + f[h+1][j][t-1])`.
   - Then `f[i][j][1] = f[i][j][k] + s[j] - s[i-1]`.
4. Return `f[1][n][1]`.

The split recurrence looks at the leftmost of the `t` piles: it occupies some prefix `i..h` reduced to one pile, while the rest becomes `t - 1` piles. The last line models the final merge of `k` piles into one, which costs the sum of the entire interval because every stone in it ends in the final pile.

```text
mergeStones(stones, k):
    n = length(stones)
    if (n - 1) % (k - 1) != 0: return -1
    s = prefix sums of stones
    f[1..n][1..n][1..k] = infinity
    for i in 1..n: f[i][i][1] = 0
    for len in 2..n:
        for i in 1..n-len+1:
            j = i + len - 1
            for t in 1..k:
                for h in i..j-1:
                    f[i][j][t] = min(f[i][j][t], f[i][h][1] + f[h+1][j][t-1])
            f[i][j][1] = f[i][j][k] + s[j] - s[i-1]
    return f[1][n][1]
```

The invariant is that `f[i][j][t]` is the true optimum for every interval of the current length, proved by induction. Any strategy for `t` piles has a leftmost pile, and the boundary after it is one of the splits `h`, so the recurrence covers every strategy; conversely each DP choice describes real merges, since the two parts never mix before the final merge. For `t = 1`, any strategy ends with a merge of exactly `k` piles, and that merge costs the whole interval sum, so the last line is exact. Single piles are the base case, and the divisibility check rejects exactly the infeasible instances.

## Complexity

- **Time:** `O(n^3 * k)` - lengths, starts, pile counts and splits.
- **Space:** `O(n^2 * k)` for the table.

## Edge cases

- `n = 1`: already one pile, cost `0`.
- `(n - 1)` not divisible by `k - 1`: `-1`.
- `k = 2`: ordinary adjacent stone merging.
- `k = n`: a single merge of everything, cost is the total.
- `k > n` (and `n > 1`): `-1`.
