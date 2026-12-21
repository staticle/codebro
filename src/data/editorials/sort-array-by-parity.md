Move all even values to the front and all odd values to the back; any internal order is accepted. The naive approaches are sorting with a parity key ($O(n\log n)$) or building two lists ($O(n)$ extra space). Since only the partition matters, a two-pointer scheme does it in place in linear time.

## Approach

- Put `i` at 0 and `j` at `n-1`.
- While `i < j`:
- If `nums[i]` is even, it is already on the correct side - advance `i`.
- Otherwise if `nums[j]` is odd, it is on the correct side - retreat `j`.
- Otherwise `nums[i]` is odd and `nums[j]` is even: swap them, then advance `i` and retreat `j`.

```text
i = 0
j = n - 1
while i < j:
    if nums[i] % 2 == 0: i += 1
    else if nums[j] % 2 == 1: j -= 1
    else: swap(nums[i], nums[j]); i += 1; j -= 1
return nums
```

The invariant is that every index below `i` holds an even number and every index above `j` holds an odd number. Each branch restores it: an even `nums[i]` extends the even prefix, an odd `nums[j]` extends the odd suffix, and the swap puts an even value at `i` and an odd value at `j` before both pointers move. When `i >= j`, the region between the prefix and the suffix has at most one element, which is correctly placed on either side regardless of parity (it sits after all evens and before all odds). Hence the final array satisfies the requirement.

## Complexity

- **Time:** `O(n)` - each iteration moves at least one pointer inward.
- **Space:** `O(1)` - swaps in place.

## Edge cases

- One element: the loop never runs.
- All even or all odd: one pointer walks the whole array and no swap happens.
- Zero is even, which `% 2 == 0` handles.
- The constraints make values non-negative, so `%` never yields a negative remainder.
- Duplicates need no special handling - stability is not required.
