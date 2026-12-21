Count the negative and positive entries of a sorted array and return the larger count; zeros belong to neither side. With `n <= 2000` the straightforward scan is perfectly adequate, and that is exactly what the reference does - two generator sums. The follow-up asks for $O(\log n)$, which is possible because the array is sorted, but it is not what the reference implements, so treat it as an optional refinement rather than the shipped idea.

## Approach

Walk the array once and tally each side:

1. `a` counts elements strictly greater than zero.
2. `b` counts elements strictly less than zero.
3. Return `max(a, b)`.

```text
a = 0, b = 0
for x in nums:
    if x > 0: a += 1
    if x < 0: b += 1
return max(a, b)
```

The comparison is strict on both sides, so zeros increment neither counter - the one detail that is easy to get wrong, since `x >= 0` or `x <= 0` would miscount them. The single pass sees every element exactly once and classifies it into exactly one of negative, zero or positive, so after the loop `a` and `b` are precisely the counts the problem asks for, and taking their maximum is the answer by definition.

Because the array is non-decreasing, all negatives form a prefix and all positives a suffix. That structure would allow binary searches for the first zero and the first positive, giving $O(\log n)$ - a worthwhile mention if an interviewer asks for the follow-up, but unnecessary here and not part of the reference.

## Complexity

- **Time:** $O(n)$ - one pass, two constant-time comparisons per element.
- **Space:** $O(1)$ - two counters.

## Edge cases

- All zeros: both counts are zero, returns `0`.
- All positive or all negative: the other count is zero, returns `n`.
- Zeros mixed in: they are skipped, e.g. `[-3,-2,-1,0,0,1,2]` gives `max(2, 3) = 3`.
- `n = 1`: returns `1` for a single non-zero element and `0` for a single zero.
