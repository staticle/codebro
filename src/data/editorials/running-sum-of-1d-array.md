Given `nums`, return `runningSum[i] = nums[0] + ... + nums[i]`. With at most 1000 elements and values in `[-10^6, 10^6]`, a single pass is optimal. The naive trap is recomputing `sum(nums[:i+1])` for every `i`, which is `O(n^2)`, or accidentally mutating the caller's array when an in-place version is not expected.

## Approach

Fold the array left with addition, appending each partial total:

1. Start with `total = 0` and an empty result.
2. For each value `v` in `nums`, set `total += v` and append `total`.
3. Return the result.

```text
runningSum(nums):
    total = 0
    ans = []
    for v in nums:
        total += v
        ans.append(total)
    return ans
```

After the `i`-th iteration, `total` is the sum of the first `i+1` elements by induction: it starts as the empty sum, and each step adds exactly the next element. Therefore `ans[i] = sum(nums[0..i])`, which is the required running sum, and the result has the same length as the input. Each step reads one element and writes one total, so the loop is a single sweep with no nested work. The reference solution's `accumulate` is precisely this left fold.

## Complexity

- **Time:** `O(n)` - one addition per element; no prefix is ever recomputed.
- **Space:** `O(n)` for the result (`O(1)` extra beyond the output; the input can be overwritten in place if allowed).

## Edge cases

- A single element: the result is that element.
- Negative values: totals decrease; the fold never assumes positivity.
- Zeros: totals repeat, e.g. `[1,0,1]` gives `[1,1,2]`.
- Repeated values: identical elements add repeatedly, e.g. `[1,1,1]` gives `[1,2,3]`.
- Extremes: 1000 values of magnitude `10^6` keep every partial sum within `10^9`, which fits a signed 32-bit integer; wider types are harmless.
- An empty input would return `[]`, matching the empty fold, though the constraints require at least one element.
