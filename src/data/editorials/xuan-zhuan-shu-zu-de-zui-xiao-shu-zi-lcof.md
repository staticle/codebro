A sorted non-decreasing array was rotated by moving a prefix to the end; find its minimum. Duplicates may be present. A plain binary search against the left end fails - the array is not sorted, and the left value can be smaller or larger than the minimum's neighbourhood. A linear scan is `O(n)` and ignores the structure. Duplicates are the real complication: with `[2, 2, 2, 0, 1]`, no comparison with the middle alone distinguishes the halves.

## Approach

Binary search with the right end as the reference: keep `l = 0`, `r = n - 1`, and while `l < r` let `m = (l + r) / 2`.

- If `nums[m] > nums[r]`: the minimum lies strictly right of `m`. The stretch from `m` to `r` contains a descent (it ends lower than it starts), so the minimum is at or after `m + 1`; set `l = m + 1`.
- If `nums[m] < nums[r]`: the stretch `m..r` is non-decreasing, so its smallest value is `nums[m]`, and the minimum of the whole interval is at or left of `m`; set `r = m`.
- If `nums[m] == nums[r]`: no information - drop `r` with `r -= 1`.

```text
l = 0; r = len(numbers) - 1
while l < r:
    m = (l + r) / 2
    if numbers[m] > numbers[r]:   l = m + 1
    elif numbers[m] < numbers[r]: r = m
    else:                        r -= 1
return numbers[l]
```

The invariant is that the minimum of the original array is still inside `[l, r]`. The first two cases follow from monotonicity of the two sorted runs. In the equal case, `nums[r]` has a copy at `m` with `m < r`, so removing position `r` cannot remove the last occurrence of the minimum's value - it survives at `m` or earlier. The interval shrinks every iteration (`m < r` when `l < r`, and `l` increases otherwise), so the loop terminates with `l == r`, where the answer is `numbers[l]`.

## Complexity

- **Time:** `O(log n)` when duplicates are sparse; `O(n)` worst case (all elements equal, where each equal step removes one index).
- **Space:** `O(1)`.

## Edge cases

- Not rotated at all (`[1, 2, 3]`): returns 1.
- Single element: the loop does not run.
- `[2, 2, 2, 0, 1]`: the equal branch peels off the 2s and the search lands on 0.
- All equal: returns that value after the linear worst case.
- Duplicates straddling the pivot are exactly what the `r -= 1` branch is for.
