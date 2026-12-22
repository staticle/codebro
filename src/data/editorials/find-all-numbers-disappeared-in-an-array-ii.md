Given `nums` and a range `[lower, upper]`, group every integer of the range that does not occur in `nums` into maximal contiguous ranges, in increasing order. The traps are small: emitting each missing integer separately instead of grouping it, forgetting that duplicates in `nums` must not create empty ranges, and mishandling values outside `[lower, upper]`. The bound `upper <= 10^5` even allows a boolean array, but the reference sorts the distinct values and sweeps the range once.

## Approach

- Keep `prev = lower - 1`, the largest value below the current gap, and an empty answer list.
- Iterate over the sorted distinct values of `nums`.
- Skip values below `lower`, stop at values above `upper`.
- For a value `x` in range, if `x - prev > 1` then `[prev + 1, x - 1]` is a maximal missing range; append it. Then set `prev = x`.
- After the loop, if `prev < upper`, append the final range `[prev + 1, upper]`.

```text
ans = []
prev = lower - 1
for x in sorted(set(nums)):
    if x < lower: continue
    if x > upper: break
    if x - prev > 1:
        ans.append([prev + 1, x - 1])
    prev = x
if prev < upper:
    ans.append([prev + 1, upper])
return ans
```

The sweep maintains the invariant that `prev` is the largest present value not exceeding the current position (or the sentinel `lower - 1`). Between two consecutive present values `prev` and `x` there is a gap exactly when `x - prev > 1`, and in that case every integer in `(prev, x)` is missing and none of them is adjacent to a present value, so `[prev + 1, x - 1]` is exactly one maximal range. Distinct sorted values make the ranges disjoint and increasing, and the closing step handles the tail up to `upper`. Values below `lower` or above `upper` are ignored, so they can neither shrink nor split a range.

## Complexity

- **Time:** `O(n log n)` for sorting (deduplication via a set is `O(n)`), then `O(n)` for the sweep.
- **Space:** `O(n)` for the set/sorted copy and the output.

## Edge cases

- No value in range: the whole `[lower, upper]` is returned as one range.
- Every value of the range present: return `[]`.
- Duplicates such as `[1, 1]`: deduplication prevents an empty range between equal values.
- Values outside `[lower, upper]`: skipped (`nums = [0, 100]`, `lower = 5`, `upper = 7` gives `[[5, 7]]`).
- `lower == upper`: either one single-element range or nothing.
- A present value equal to `lower` or `upper` only trims the corresponding end.
- `nums` can be much longer than the range; the sweep still visits each distinct value once.
