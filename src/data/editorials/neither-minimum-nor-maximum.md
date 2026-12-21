Given an array of distinct positive integers, return any value that is neither the minimum nor the maximum, or `-1` when no such value exists. With at most 100 elements the constraints are tiny, so the only real question is recognizing when an answer exists at all. The naive trap is assuming the second element works, or sorting first when a single scan suffices.

## Approach

Find the minimum `mi` and the maximum `mx`, then scan the array and return the first value different from both. If the scan finds nothing, return `-1`.

Because the values are distinct, an array of three or more elements always has one strictly between `mi` and `mx` - the second smallest, for example. Arrays of one or two elements consist entirely of extremes, so `-1` is the only possible answer there.

```text
findNonMinOrMax(nums):
    mi = min(nums)
    mx = max(nums)
    for x in nums:
        if x != mi and x != mx:
            return x
    return -1
```

The scan only returns a value after checking it against both extremes, so any returned value is valid. If nothing is returned, every element equals `mi` or `mx`; distinctness then forces at most two elements, so the array has no middle value and `-1` is correct. Conversely, when the array has at least three elements, the second smallest differs from both extremes, so the scan is guaranteed to return it.

## Complexity

- **Time:** $O(n)$ - two passes for the extremes and one for the scan.
- **Space:** $O(1)$ - only the two extreme values are stored.

## Edge cases

- `nums = [1]` or `[1, 2]`: `-1`, every element is an extreme.
- `nums = [2, 1, 3]`: the middle value `2`.
- Several valid answers: `[3, 2, 1, 4]` may return `3` or `2`; the judge accepts any.
- The maximum comes first: the scan does not depend on position.
- Values are distinct by the constraints, so no tie handling is needed.
