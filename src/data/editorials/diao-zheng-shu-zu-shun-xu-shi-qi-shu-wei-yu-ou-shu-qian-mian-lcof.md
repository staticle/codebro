Reorder an integer array so every odd number comes before every even number. The relative order within the odd group and within the even group is not specified, so any valid arrangement is accepted: for `[1,2,3,4]` both `[1,3,2,4]` and `[3,1,2,4]` are correct. Up to 50000 elements. The naive trap is a stable partition built by repeatedly shifting elements, which is `O(n^2)`; allocating two fresh arrays works but ignores that the reordering can be done in place in one pass.

## Approach

One pass with a boundary index `j` that marks the end of the odd prefix. For each position `i`, if `nums[i]` is odd, swap it with `nums[j]` and advance `j`. If it is even, do nothing. The swap puts the odd value into the prefix and hands the value that was at `j` to position `i`.

```text
j = 0
for i in 0..len(nums)-1:
    if nums[i] is odd:
        swap(nums[i], nums[j])
        j++
return nums
```

## Correctness

Invariant after each iteration: `nums[0..j-1]` are all odd, and `nums[j..i]` are all even. Initially the ranges are empty. If `nums[i]` is even it joins the even region. If it is odd, `nums[j]` was the first even element of the even region (or `i == j` when the region is empty), so swapping moves the odd value to the boundary and the even value to `i`; the two regions stay correct and `j` grows by one. At the end every element has been processed, so all odds lie in the prefix and all evens after it.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - the array is reordered in place, and the array itself is returned.

## Edge cases

- All odd: `j` tracks `i`, every swap is with itself, the array is unchanged.
- All even: `j` stays 0, nothing moves.
- Single element: no-op.
- Mixed with duplicates: values are only compared for parity, so duplicates are irrelevant.
- Relative order inside each group is not preserved (the prefix receives odds in the order they were found, but evens get displaced), which the problem explicitly allows.
- The constraints guarantee positive values; with negatives, a remainder test like `x % 2 == 1` would need adjusting, since `-3 % 2` is `-1` in several languages.
