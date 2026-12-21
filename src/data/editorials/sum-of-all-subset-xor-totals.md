We need the sum of the XOR totals of every subset of `nums`. A subset is chosen by indices, so two subsets with equal values still count separately, and the empty subset has XOR total zero. The length is at most 12, which is the constraint that matters: there are only $2^{12}=4096$ subsets. The naive trap is to collect distinct XOR results or to reason about values as if duplicate numbers were one choice; that would undercount. Enumerating every index mask is both simple and exact at this size.

## Approach

Represent each subset by a bitmask from `0` to `2^n - 1`. Bit `j` being set means `nums[j]` is included. For each mask, XOR the selected values, starting from zero so the empty mask contributes the correct total. Add that XOR total to the answer.

```text
answer = 0
n = length(nums)

for mask in 0 .. (1 << n) - 1:
    total = 0
    for j in 0 .. n - 1:
        if mask has bit j set:
            total = total XOR nums[j]
    answer += total

return answer
```

Every subset corresponds to exactly one mask, and every mask corresponds to exactly one subset, so the outer loop visits each subset once. The inner loop computes the XOR of precisely the elements selected by that mask, which is the definition of the subset's XOR total. Summing those totals gives the requested value. Duplicate values at different indices remain different masks, matching the requirement that equal-valued subsets are counted multiple times. The empty subset is included and adds zero, so it changes nothing.

## Complexity

- **Time:** `O(n 2^n)` - there are $2^n$ masks and each examines `n` bits. With `n <= 12` this is at most about 49,000 bit checks.
- **Space:** `O(1)` extra - only the current mask, XOR total, and answer are stored; the input array is not copied.

## Edge cases

- A single element `x`: the subsets are empty and `[x]`, so the answer is `x`.
- All elements zero: every XOR total is zero, so the answer is zero.
- Duplicate values: they appear in separate masks and are counted separately, as required.
- The empty subset: it contributes zero but is still part of the enumeration.
- Maximum `n = 12`: the mask count is 4096, well within limits.
- Values up to 20 use only a few bits, but the algorithm does not depend on that range.
