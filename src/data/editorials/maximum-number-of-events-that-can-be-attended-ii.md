Choose at most `k` events, no two overlapping - the end day is inclusive, so a later event must start strictly after the previous end - and maximize the sum of values. The naive trap is subset search, which is exponential. A DP over events without precomputing the next compatible event costs `O(n^2 k)`, too slow for `n` up to `10^5`. The constraint that matters is `k * events.length <= 10^6`: a memoized table of `n * k` states, each resolved with an `O(log n)` binary search, fits.

## Approach

Sort the events by start day. For each event `i`, find `next(i)`, the first index after `i` whose start day is greater than `events[i][1]` - a binary search over start days (`bisect_right` keyed on the start, with `lo = i + 1`).

Then a memoized DFS on `(i, k)`:

- `dfs(i, k)` is the best value obtainable from events `i..n-1` with `k` attendances left.
- Skip event `i`: `dfs(i + 1, k)`.
- If `k > 0`, attend it: `events[i].value + dfs(next(i), k - 1)`.
- The answer is the maximum of the two, cached per state.

```text
sort events by start day
next(i) = first index j > i with events[j].start > events[i].end

dfs(i, k):
    if i == n: return 0
    if memo[i][k] is cached: return memo[i][k]
    best = dfs(i + 1, k)
    if k > 0:
        best = max(best, events[i].value + dfs(next(i), k - 1))
    memo[i][k] = best
    return best

return dfs(0, k)
```

Any feasible set of events from `i..n-1` either excludes `i`, which is bounded by `dfs(i+1, k)`, or includes it. In the second case every other chosen event must start after `events[i].end` - the inclusive end forbids touching - so they all lie in `next(i)..n-1`, at most `k-1` of them, bounding the value by `events[i].value + dfs(next(i), k - 1)`. Both bounds are attained, so by induction the recurrence computes the optimum.

## Complexity

- **Time:** $O(n k \log n)$ - `n*k` states, each doing one binary search; sorting adds $O(n \log n)$.
- **Space:** $O(n k)$ for the memo table, plus $O(n)$ recursion depth.

## Edge cases

- `k = 1`: the answer is the largest single event value.
- `k` larger than the number of pairwise compatible events: the extra capacity is simply unused.
- Touching events (`[1,2]`, `[2,3]`): they conflict, so the search uses `start > end`, not `start >= end`.
- Equal start days: `lo = i + 1` keeps the search in the suffix and prevents reusing event `i`.
- Values: `k * n <= 10^6` together with `k <= n` implies `k <= 1000`, so the total value stays below `10^9` and fits 32 bits - though a 64-bit accumulator costs nothing.
