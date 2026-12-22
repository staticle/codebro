Each step replaces every element using only comparisons with its two neighbors in the previous array: `+1` if it is greater than its left neighbor, `-1` if it is less than or equal to its right neighbor, boundaries contributing only the checks that exist. With `n, k <= 100` the intended solution is a direct simulation in `O(nk)`; the trap is updating in place, so index `i + 1` compares against an already-changed `nums[i]` and the whole step becomes order-dependent.

## Approach

- Keep `nums` as the current snapshot and `updated` as a working copy initialized to the same values.
- For each of the `k` steps, for each index `i`, apply both rules against `nums`:
- If `i > 0` and `nums[i] > nums[i - 1]`, increment `updated[i]`.
- If `i < n - 1` and `nums[i] <= nums[i + 1]`, decrement `updated[i]`.
- Both checks read only `nums`, never `updated`, so all indices are effectively updated simultaneously.
- After the step, set `nums` to a copy of `updated` and continue.

```text
updated = copy(nums)
for step in 1..k:
    for i in 0..n-1:
        if i > 0 and nums[i] > nums[i-1]: updated[i] += 1
        if i < n-1 and nums[i] <= nums[i+1]: updated[i] -= 1
    nums = copy(updated)
return nums
```

At the start of each step `updated[i] == nums[i]` for every `i`, because the copy at the end of the previous step makes them equal again. The two conditionals therefore add exactly the deltas the definition prescribes, computed from the untouched snapshot - no index ever sees a partially updated array. By induction on the step count, `nums` after `t` steps equals the array the rules produce after `t` steps, so after `k` steps the loop returns exactly the requested result.

## Complexity

- **Time:** `O(n k)` - every step touches every index once, with constant work per index.
- **Space:** `O(n)` for the snapshot and the working copy.

## Edge cases

- `n = 2`: each index has one neighbor, so index 0 applies only the right check and index 1 only the left check.
- All-equal array: the left check is false and the right check true, so elements drift downward.
- Values may become negative even though the input is positive - there is no clamping.
- `[1,1,2,2]` with `k = 2` gives `[0,0,2,2]` then `[-1,-1,2,2]`.
- `k = 0` (not in the constraints) returns the input unchanged.
