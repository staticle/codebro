Bursting a balloon earns the product of its current neighbors, and those neighbors change as balloons disappear. Deciding "which balloon to burst first" splits the array into two parts whose boundary values have also changed, so the natural greedy or first-burst recursion does not decompose cleanly. The array has at most 300 balloons, so an interval dynamic program over the range of already-removed balloons is the right scale.

## The key observation

Think about the last balloon burst in an interval instead of the first. At that moment every other balloon strictly between the interval's boundaries is gone, so the last balloon's neighbors are exactly the two boundary balloons - which never move. Pad `nums` with a `1` at each end, so index `0` and `n+1` are permanent sentinels. Then `f[i][j]`, the best coins from bursting everything strictly between `i` and `j`, depends only on smaller intervals.

## Approach

Build `arr = [1] + nums + [1]` and a `(n+2) x (n+2)` table of zeros. For every interval `(i, j)` with at least one balloon inside (`j >= i + 2`), try each `k` in `(i, j)` as the last balloon burst:

`f[i][j] = max(f[i][k] + f[k][j] + arr[i] * arr[k] * arr[j])`

The two subintervals are burst first, independently, and then `k` is burst between the sentinels `i` and `j`. Fill by increasing interval length: `i` descending from `n-1` to `0`, `j` ascending from `i+2` to `n+1`. The answer is `f[0][n+1]`.

```text
arr = [1] + nums + [1]
f = zeros (n+2) x (n+2)
for i from n-1 down to 0:
    for j from i+2 to n+1:
        for k from i+1 to j-1:
            f[i][j] = max(f[i][j], f[i][k] + f[k][j] + arr[i]*arr[k]*arr[j])
return f[0][n+1]
```

Fix an interval `(i, j)` and consider an optimal order for bursting it. Let `k` be the last balloon burst. Everything in `(i, k)` and `(k, j)` was burst earlier, and none of those bursts could see past `k`, so the coins from the two sides are exactly the subproblems, plus `arr[i] * arr[k] * arr[j]` for the final burst. Conversely, concatenating optimal orders for the two sides and then bursting `k` is a valid order. The recurrence therefore examines every possible last balloon and keeps the best, and induction on interval length establishes that each table entry is optimal.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` intervals with `O(n)` choices of last balloon.
- **Space:** `O(n^2)` for the table.

## Edge cases

- One balloon: returns `1 * nums[0] * 1`.
- Two balloons: burst the smaller-context one first, which the DP compares.
- Zeros in `nums`: a zero balloon contributes nothing when burst but can still be the last one between sentinels, so the DP must consider it.
- All ones: every order yields the same total, `n`.
- `n = 300`: the cubic loop is about 27 million transitions, fine.
- Large values: coins can exceed 32-bit range, so use a wide integer type.
