A binary array of up to 100,000 elements; return the longest contiguous subarray with as many zeros as ones. The naive approach counts zeros and ones for every subarray, which is quadratic. Sliding windows do not work either: growing a window can improve or worsen the balance, so there is no monotone condition to shrink on. The reference converts the problem to "longest zero-sum subarray" and uses prefix sums.

## Approach

Replace `0` with `-1` and keep `1` as `+1`. Then a subarray has equal zeros and ones exactly when its sum is zero.

Now use prefix sums: a subarray `(j, i]` has sum zero iff the prefix sums at `j` and `i` are equal. Keep a hash map from prefix-sum value to the earliest index where it occurred, seeded with `{0: -1}` for the empty prefix. Scan the array, updating the running sum `s`; if `s` was seen at index `j`, the subarray `nums[j+1..i]` is balanced with length `i - j`; otherwise record `i`. Track the maximum length seen.

Storing only the first occurrence is what makes each candidate as long as possible for its right endpoint.

```text
d = {0: -1}
ans = 0
s = 0
for i, x in enumerate(nums):
    s += 1 if x == 1 else -1
    if s in d:
        ans = max(ans, i - d[s])
    else:
        d[s] = i
return ans
```

Correctness: the `0 -> -1` mapping makes "equal number of zeros and ones" identical to "sum zero". A subarray `(j, i]` sums to zero iff its two bounding prefix sums are equal, and equal prefix sums at `j < i` conversely give a zero-sum subarray of length `i - j`. Since the map keeps the earliest `j` for each value, every right endpoint is paired with the longest valid subarray ending there, so the maximum over `i` is the global optimum.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` map operations.
- **Space:** `O(n)` - at most `n + 1` distinct prefix sums.

## Edge cases

- All zeros or all ones: `0`.
- Single element: `0`.
- `[0,1]`: `2`.
- `[0,1,0]`: `2` - the whole array has two zeros and one one.
- Whole array balanced, e.g. `[0,1,1,0]`: `4`, because the final prefix sum equals the seed `0` stored at index `-1`.
- Long alternating runs: the entire array is returned.
- Leading imbalance, e.g. `[1,1,0,1,0]`: `4`, from `[1,0,1,0]` - the window starts after the repeated prefix sum.
