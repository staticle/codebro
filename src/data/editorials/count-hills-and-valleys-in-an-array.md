An index is a hill if both closest non-equal neighbors are smaller, a valley if both are larger, and adjacent equal indices belong to the same hill or valley. Ends never count because they lack a neighbor on one side. With $n \le 100$ anything passes, but the naive traps are real: comparing `nums[i-1]` and `nums[i+1]` directly reports the wrong thing inside a plateau (`[2,4,1,1,6]`: index 3's left neighbor is another 1, not the 4), and counting every index of a plateau counts one valley several times.

## Approach

One left-to-right pass with two pointers. `j` is the last index that was actually evaluated - the right end of the previous distinct run - so `nums[j]` is the closest non-equal value to the left of the current run. For `i` from 1 to `n-2`:

1. If `nums[i] == nums[i+1]`, `i` is not the last index of its run: skip it and leave `j` untouched.
2. Otherwise `nums[i+1]` is the closest non-equal neighbor on the right. Count a hill if `nums[i] > nums[j]` and `nums[i] > nums[i+1]`; count a valley if `nums[i] < nums[j]` and `nums[i] < nums[i+1]`.
3. Set `j = i`.

```text
ans = 0
j = 0
for i in 1 .. n-2:
    if nums[i] == nums[i+1]: continue
    if nums[i] > nums[j] and nums[i] > nums[i+1]: ans += 1
    if nums[i] < nums[j] and nums[i] < nums[i+1]: ans += 1
    j = i
return ans
```

The invariant is that just before evaluating `i`, `nums[j]` is the value of the closest non-equal neighbor on the left (or `nums[0]` when no distinct value exists there yet), and `nums[i+1]` is the closest non-equal neighbor on the right exactly when `nums[i] != nums[i+1]`. Skipped indices form a run equal to their successors, so only the run's last index is compared, once; `j` then points at that run's end, the nearest distinct value for the next run. Comparing against an equal `nums[j]` yields neither hill nor valley, matching the rule that a missing non-equal neighbor disqualifies the index. Every hill or valley is represented by exactly one evaluated index, so the count is exact.

## Complexity

- **Time:** $O(n)$ - each index is visited once.
- **Space:** $O(1)$.

## Edge cases

- All elements equal: every `i` is skipped, answer 0.
- Strictly increasing or decreasing: no index is both greater or both smaller than its neighbors, answer 0.
- `[2,4,1,1,6,5]`: hills at 4 and 6, one valley for the run of 1s, answer 3.
- A plateau at the start or end: its boundary index lacks a distinct neighbor on one side and is not counted.
- `n = 3`: only the middle index is checked.
- Alternating `[1,3,1,3,1]`: three interior extrema.
