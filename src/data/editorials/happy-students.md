Each student has a threshold `nums[i]`. If exactly `x` students are selected, a selected student is happy when `x > nums[i]` and an unselected one when `x < nums[i]`. We must count selections where everyone is happy. Enumerating all `2^n` subsets is the naive trap, since `n` reaches `10^5`. The crucial reduction is that only the group size matters, and for a fixed size the valid group - if one exists - is forced.

## The key observation

Fix `x`. A student with `nums[i] < x` cannot be left out, because an unselected student needs `nums[i] > x`. A student with `nums[i] > x` cannot be selected. A student with `nums[i] == x` can be neither selected nor unselected, so any such student makes `x` impossible. Hence a valid selection of size `x` exists iff exactly `x` students have thresholds below `x` (they are all selected) and none equals `x`. Sorting turns this into two boundary comparisons.

## Approach

- Sort `nums`.
- For each `x` in `0..n`:
  - If `x > 0` and `nums[x-1] >= x`, skip: the largest selected threshold is not strictly below `x`.
  - If `x < n` and `nums[x] <= x`, skip: the smallest unselected threshold is not strictly above `x`.
  - Otherwise count `x` as valid.
- Return the count.

```text
sort(nums)
ans = 0
for x in 0 .. n:
    if x > 0 and nums[x - 1] >= x: continue
    if x < n and nums[x] <= x: continue
    ans += 1
return ans
```

After sorting, the `x` smallest thresholds are the most favorable selected set: if any size-`x` group works, replacing a selected student by an unselected one with a smaller threshold cannot break happiness. For that prefix the only conditions are `nums[x-1] < x` (the largest selected is happy) and `nums[x] > x` (the smallest unselected is happy). All other selected values are no larger and all other unselected values no smaller, so these two conditions are sufficient as well as necessary. The loop checks their negations exactly, and each feasible size is counted once; when it is feasible, the group is unique (everything below `x` selected, everything above unselected).

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` checks.
- **Space:** `O(1)` extra beyond the input.

## Edge cases

- `x = 0`: the empty selection is valid iff `nums[0] > 0`.
- `x = n`: always valid, since `nums[i] < n` by the constraints, so both boundary tests pass.
- `[1, 1]`: `x = 1` fails, while `x = 0` and `x = 2` work, so the answer is `2`.
- All zeros: only `x = n` works, answer `1`.
- Duplicates: the strict comparisons `>=` and `<=` correctly reject sizes equal to a threshold.
- `n = 1`: with `nums[0] = 0` the only valid size is `1` (select the student), answer `1`.
