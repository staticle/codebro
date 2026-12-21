Choose one integer from each interval `[start[i], start[i] + d]`; the score is the minimum absolute difference between any two chosen numbers, and the goal is to maximize it. With `n <= 10^5` and coordinates up to `10^9`, the naive traps are exponential assignment search and DP over coordinate values. The decision version - "is score at least `m` achievable?" - is a simple greedy scan, and it is monotone in `m`, which is exactly what binary search needs.

## The key observation

If gap `m` is achievable then every smaller gap is achievable with the same choices, so feasibility is monotone. For a fixed `m`, sort the intervals by left endpoint and place each number as far left as possible: `last = max(st, last + m)`. If that exceeds `st + d`, the current interval is too far left for even the smallest valid previous choice, and no other assignment of the prefix could help.

## Approach

Sort `start`. The check sweeps intervals left to right with `last = -infinity`, greedily choosing the smallest value that is at least `last + m` and inside the interval. Binary search the largest feasible `m` between `0` and `start[-1] + d - start[0]`, the widest possible span, rounding the midpoint up.

```text
maxPossibleScore(start, d):
    sort(start)
    check(m):
        last = -infinity
        for st in start:
            if last + m > st + d: return false
            last = max(st, last + m)
        return true
    l = 0; r = start[-1] + d - start[0]
    while l < r:
        mid = (l + r + 1) / 2
        if check(mid): l = mid
        else: r = mid - 1
    return l
```

The check maintains that `last` is the smallest possible value of the `i`-th chosen number over all valid assignments of the first `i + 1` numbers with pairwise gaps at least `m`. If `last + m > st + d`, every valid prefix assignment ends at a value at least `last`, so the next number would have to exceed the interval - infeasible. Otherwise `max(st, last + m)` is inside the interval, respects the gap, and is minimal, preserving the invariant. By induction the check is exact, and monotonicity makes the binary search return the true maximum.

## Complexity

- **Time:** `O(n log n + n log R)` where `R <= 2 * 10^9` - about 31 feasibility checks after sorting.
- **Space:** `O(1)` beyond the sort (or `O(n)` counting the sorted copy).

## Edge cases

- `d = 0`: the intervals are points, and the answer is the smallest gap between sorted starts, `0` when duplicates exist.
- All starts equal: the intervals coincide, so the answer is `d / (n - 1)` rounded down - the best spread of `n` numbers inside a span of `d`.
- Two intervals: the upper bound is `d`, and the search finds the best split.
- Duplicate starts: the greedy `max` handles them without special cases.
- Answer `0`: always feasible, and `l` starts at `0`.
- Arithmetic on coordinates can exceed 32 bits (`last + m` may pass `2 * 10^9`), so use 64-bit intermediates for `last` and for the midpoint.
