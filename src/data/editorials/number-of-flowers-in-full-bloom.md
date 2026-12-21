Each flower is in full bloom on the inclusive interval `[start, end]`, and each person arriving at time `p` needs the number of intervals covering `p`. With `5 * 10^4` flowers and people, scanning all flowers per person is `2.5 * 10^9` checks. The observation that unlocks it: `p` is covered iff `start <= p` and `end >= p`, so the two conditions can be counted separately. Sort all starts and all ends independently, then for each person count starts at most `p` minus ends strictly less than `p`, each by binary search.

## Approach

1. Extract and sort the start times and the end times.
2. For each person `p`: `bisect_right(starts, p)` counts flowers that have started (start `<= p`).
3. `bisect_left(ends, p)` counts flowers that have already ended (end `< p`).
4. Their difference is the number of flowers in bloom.

```text
starts = sorted(start for (start, end) in flowers)
ends   = sorted(end for (start, end) in flowers)
ans = []
for p in people:
    ans.append(upper_bound(starts, p) - lower_bound(ends, p))
return ans
```

The invariant is that for any `p`, the two binary searches partition the flowers that have started by time `p`: each has either ended before `p` (in the `lower_bound` prefix of `ends`) or is still blooming (`end >= p`). Because `end >= start` for every flower, the ended set is a subset of the started set, so the difference is non-negative and exact. Using `upper_bound` for starts and `lower_bound` for ends is what makes the interval inclusive at both ends: a flower with `start = p` or `end = p` is counted.

## Complexity

- **Time:** `O(n log n + m log n)` - two sorts and one pair of binary searches per person.
- **Space:** `O(n)` for the two arrays, plus the output.

## Edge cases

- `p` before every start: both searches return 0, answer 0.
- `p` after every end: every started flower has ended, answer 0.
- `p` exactly at a start: counted (the upper bound includes it).
- `p` exactly at an end: counted, because `lower_bound` excludes only ends strictly less than `p`.
- Several identical intervals: each flower is an independent entry in both arrays.
- Unsorted input: sorting the two projections is all that is needed.
- Repeated arrival times: each is answered independently with the same result.
