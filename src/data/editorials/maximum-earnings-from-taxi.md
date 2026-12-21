Drive from point 1 to point `n` without turning back, carrying at most one passenger at a time, and choose rides `[start, end, tip]` to maximize the sum of `end - start + tip`. There are up to `3 * 10^4` rides and `n` up to `10^5`. The naive trap is exponential - try every subset of non-overlapping rides. A second trap is a point-by-point DP that, at every one of the `n` points, rescans all rides to find the best one ending there. The reference compresses the problem onto the rides themselves.

## The key observation

Once rides are sorted by start, what matters after a ride is only its end point: dropping off and picking up at the same point is allowed, so the next ride may start anywhere at or after `end`. The available rides are therefore always a suffix of the sorted list, and the index of that suffix is the only state needed.

## Approach

1. Sort rides by start.
2. Define memoized `dfs(i)`: the best earnings using only rides `i..m-1`, with the taxi free at or before `rides[i].start`.
3. For ride `i`, either skip it - `dfs(i + 1)` - or take it: earn `end - start + tip` and continue with `dfs(j)`, where `j` is the first index at least `i + 1` whose start is at least `end`, found by binary search.
4. `dfs(i)` is the maximum of the two.

```text
sort rides by start
memo = {}
dfs(i):
    if i == len(rides):
        return 0
    (st, ed, tip) = rides[i]
    j = lower_bound(rides, ed, lo = i + 1, key = start)
    return max(dfs(i + 1), dfs(j) + ed - st + tip)
return dfs(0)
```

By induction from the end of the list: any plan on the suffix either does not use ride `i`, earning at most `dfs(i + 1)`, or uses it; then every later ride must start at or after `ed`, and because the list is sorted by start those are exactly the indices from `j` on, so the remainder earns at most `dfs(j)` and the plan at most `ed - st + tip + dfs(j)`. Both branches are realizable, so the recursion is exact, and the base case `i == m` is 0. Memoization changes only how often values are computed, not the values.

## Complexity

- **Time:** `O(m log m)` - sorting plus one binary search per memoized state, with `m = rides.length <= 3 * 10^4`.
- **Space:** `O(m)` for the memo table and recursion stack.

## Edge cases

- Overlapping rides: at most one is carried at a time, enforced by the `start >= end` search.
- A ride ending exactly where another starts: allowed, and `lower_bound` on `end` chains them.
- Taking no ride: reachable by skipping, and returns 0 - though every ride here has positive profit.
- Several rides with the same start: sorting keeps them adjacent; the binary search is unaffected.
- `n` larger than every endpoint: nothing changes, since the DP never uses `n`.
- Deep chains: recursion can reach `m` levels, so some languages need a raised limit or an iterative form.
