Each `nums[i]` is a non-empty array of distinct positive integers, and the task is to return the values contained in all of them, sorted ascending. Two details of the input make this easy: the total number of elements is at most 1000, and every value is at most 1000. So a frequency array over values replaces any set intersection or sorting: count in how many arrays each value occurs, keep the values whose count equals the number of arrays, and read them in ascending order. The naive trap is counting duplicates within one array - guaranteed not to exist - and forgetting that the result must be sorted.

## Approach

1. Allocate `cnt` of size 1001.
2. For every array and every value in it, increment `cnt[value]`.
3. Scan `value` from 0 to 1000 and collect those with `cnt[value] == nums.length`.

```text
cnt = array of 1001 zeros
for arr in nums:
    for x in arr:
        cnt[x] += 1

ans = []
for x in 0..1000:
    if cnt[x] == len(nums):
        ans.append(x)
return ans
```

The invariant is that after processing all arrays, `cnt[x]` equals the number of arrays containing `x`. This is exactly where the distinctness guarantee matters: an array can contribute at most one to a value's counter, so the counter measures presence across arrays and not raw occurrences. A value is in the intersection exactly when it is present in all `len(nums)` arrays, and the scan visits values in increasing order, so the output is sorted by construction.

## Complexity

- **Time:** `O(e + V)` where `e` is the total number of elements and `V = 1001` is the value bound.
- **Space:** `O(V)` for the counter, plus the output.

## Edge cases

- A single array: every distinct value qualifies, returned sorted.
- Disjoint arrays: the answer is `[]`.
- Values of 1000: the counter must have index 1000, so its size is 1001 rather than 1000.
- Arrays of very different lengths: only presence matters, not length.
- A value repeated across arrays (the normal case) is counted once per array.
- The same value can never repeat inside one array by the constraints, so no deduplication is needed.
