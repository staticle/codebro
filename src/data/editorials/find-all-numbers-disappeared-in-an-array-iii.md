`nums` may contain duplicates and values far outside `[lower, upper]`, and the requested range can span up to $10^9$ integers. Return the missing values of the range grouped into maximal contiguous intervals. Walking the whole range or allocating a boolean array of size `upper - lower + 1` is the naive trap: the range is huge while `nums` has at most $10^5$ entries.

## Approach

Sort `nums` and restrict attention to the elements inside the range using binary search: `l = bisect_left(nums, lower)` and `r = bisect_left(nums, upper + 1)`. Sweep that slice with `pre`, the smallest range value not yet covered. For each value `cur`, if `pre < cur` the gap `[pre, cur - 1]` is missing; then set `pre = cur + 1`. After the sweep, if `pre <= upper`, the tail `[pre, upper]` is missing. Duplicates are harmless: after the first copy `pre` is already `cur + 1`, so later copies produce no gap.

```text
sort(nums)
l = first position with nums[pos] >= lower
r = first position with nums[pos] > upper
ans = []; pre = lower
for pos in l .. r-1:
    cur = nums[pos]
    if pre < cur: ans.append([pre, cur-1])
    pre = cur + 1
if pre <= upper: ans.append([pre, upper])
return ans
```

The invariant is that every range value below `pre` has either appeared in the processed slice or been emitted as missing, and `pre` itself has not been covered. Because the slice is sorted and contains every `nums` element in `[lower, upper]`, each iteration emits exactly the gap before `cur`, and the final tail closes the range. Emitted intervals are separated by present values, so they are maximal, and they are produced left to right.

## Complexity

- **Time:** `O(n log n)` for sorting plus `O(n)` for the sweep.
- **Space:** `O(1)` auxiliary beyond the sort and the returned ranges.

## Edge cases

- No element lies in the range: the answer is `[[lower, upper]]`.
- Every range value appears: the answer is `[]`.
- Duplicates: counted once.
- Elements outside `[lower, upper]`: ignored by the binary-search slice.
- `lower = upper`: either one singleton range or nothing.
