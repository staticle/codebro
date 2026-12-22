Three attributes start at zero and grow each day by the triples in `increase`, and a story with requirement `[c, r, h]` triggers on the first day where all three attributes are at least those values. The naive trap is, for every story, scanning the days until it triggers: up to $10^4$ days times $10^5$ stories is $10^9$ checks. The structure of the data rules that out.

## The key observation

Every entry of `increase` is non-negative, so the cumulative attribute triple is component-wise non-decreasing over time. Therefore "story `q` is triggered by day `i`" is a monotone predicate in `i`: once true it stays true. A monotone predicate over a sorted index range is exactly what binary search needs.

## Approach

Build prefix sums `s[0..d]` with `s[0] = [0, 0, 0]` and `s[i] = s[i-1] + increase[i-1]`, so `s[i]` is the attribute triple at the end of day `i` (`d = increase.length`). For each requirement, binary search the smallest index `i` in `[0, d]` whose triple dominates it; if none does, the answer is `-1`.

```text
s[0] = [0, 0, 0]
for i in 1..d:
    s[i] = s[i-1] + increase[i-1]
for each requirement q:
    lo = 0, hi = d + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if s[mid] >= q component-wise: hi = mid
        else: lo = mid + 1
    answer[q] = lo if lo <= d else -1
```

The binary search keeps the standard lower-bound invariant: every index below `lo` fails the predicate and every index from `hi` upward passes it. When it ends, `lo = hi` is the first index that passes, or `d + 1` if the predicate is false everywhere. Because the predicate is monotone, that first passing index is exactly the trigger day; if it exceeds `d` the story never triggers and `-1` is correct. Index `0` is included on purpose: a requirement of `[0, 0, 0]` is already satisfied before any day passes.

## Complexity

- **Time:** $O(d + q \log d)$ - one prefix-sum pass, then one binary search per requirement.
- **Space:** $O(d)$ for the prefix triples.

## Edge cases

- Requirement `[0, 0, 0]`: answered `0` (example 3).
- Never reachable: `-1`.
- Zero-increase days make consecutive triples equal; binary search still returns the earliest satisfying day.
- A story satisfied exactly on the last day: `lo = d`, valid.
- Requirement equal to a prefix triple: the lower bound finds that day.
- `increase` of length 1: the search range is `[0, 1]`.
