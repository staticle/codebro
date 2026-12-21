Given a zero-free integer array, return the largest positive integer `k` such that `-k` is also present, or `-1` if no such pair exists. With $n \le 1000$ the naive $O(n^2)$ pair scan passes, but the reference uses a set for $O(n)$. Two traps: returning the largest absolute value without checking that the opposite sign exists, and forgetting that the answer must be positive - a negative `x` whose opposite is present must never be returned.

## Approach

```text
s = set(nums)
ans = -1
for x in s:
    if -x in s:
        ans = max(ans, x)
return ans
```

The Python reference is the same idea as a one-liner: `max((x for x in s if -x in s), default=-1)`. The Java and C++ references initialize `ans = -1` and update it with `max`. The set is built once; the filter depends only on membership, so iteration order is irrelevant.

A value `k` is a valid answer iff both `k` and `-k` occur in the array. The set holds exactly the distinct values, so the filter selects exactly the valid candidates. Membership is symmetric: whenever `x` qualifies, so does `-x`. Therefore the maximum over all qualifying elements is attained at a positive value (when any pair exists) and equals the largest valid `k`. Initializing to `-1` covers the case where no pair exists.

## Complexity

- **Time:** $O(n)$ expected - one pass to build the set and one pass over it, with constant-time hash lookups.
- **Space:** $O(n)$ for the set.

## Edge cases

- `[-1,2,-3,3]` returns 3.
- `[-10,8,6,7,-2,-3]` returns -1 - no opposite pair.
- `[-1,1]` returns 1.
- Duplicates such as `[5,5,-5]`: the set collapses them, still returns 5.
- All negative or all positive: no pair, returns -1.
- Zeros are excluded by the constraints, so there is no `0`/`-0` ambiguity.
- A single-element array has no pair, returns -1.
