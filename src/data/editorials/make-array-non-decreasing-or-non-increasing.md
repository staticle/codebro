Each operation changes one element by `1`, and the goal is to make `nums` non-decreasing or non-increasing with the fewest operations - the minimum `L1` distance to any monotone sequence. With `n` and every value at most 1000, the naive traps are real: greedy clamping (raise anything smaller than its predecessor) is not optimal, and sorting does not help because the target sequence is not a permutation. The small value range is the opening for a dynamic program over possible values.

## Approach

First solve the non-decreasing case, with `f[i][j]` = minimum cost to fix the first `i` elements so they are non-decreasing and the `i`-th element ends at value `j`:

- `f[i][j] = |nums[i-1] - j| + min over v <= j of f[i-1][v]`.
- For fixed `i`, the inner minimum is a prefix minimum over `j`, so one running variable `best` computed while `j` goes from `0` to `1000` removes the extra factor.
- The answer for this direction is `min over j of f[n][j]`.

For non-increasing, apply the same routine to the reversed array: `nums` is non-increasing iff its reverse is non-decreasing, and the cost is unchanged by reversal. Return the smaller of the two results.

```text
solve(a):
    f = (n + 1) x 1001 matrix of zeros
    for i in 1..n:
        best = infinity
        for j in 0..1000:
            best = min(best, f[i-1][j])
            f[i][j] = best + abs(a[i-1] - j)
    return min(f[n])

return min(solve(nums), solve(reverse(nums)))
```

Restricting target values to `0..1000` loses nothing: for `L1` isotonic regression an optimal target can be chosen from the input values (block medians), and every input value lies in that range, so the DP domain contains an optimum.

The recurrence is exact by induction. Any non-decreasing prefix ending at value `j` has its previous value `v <= j`, so its cost is `f[i-1][v] + |nums[i-1] - j|` for some `v <= j`; minimizing over `v` is the prefix minimum. Conversely every `v <= j` extends to a valid prefix, so the minimum is attainable. Taking the minimum over final values and over both directions yields the global optimum.

## Complexity

- **Time:** `O(n * V)` per direction with `V = 1001`, so `O(n * V)` overall - about 10^6 steps at the limits.
- **Space:** `O(n * V)` for the table as written; keeping only two rows reduces it to `O(V)`.

## Edge cases

- A single element: already monotone, cost `0`.
- Already non-decreasing or non-increasing: `0`.
- All values equal: `0`.
- Values at the boundaries `0` and `1000`: the DP range covers them, and moving inside the range is never worse.
- A direction only helps one way: `[3, 2, 4, 5, 0]` costs `4` as non-increasing (`[3, 3, 3, 3, 0]`) versus more as non-decreasing, so both directions must be tried.
- Plateaus in the optimum, e.g. several equal middle values, are handled by the prefix minimum.
