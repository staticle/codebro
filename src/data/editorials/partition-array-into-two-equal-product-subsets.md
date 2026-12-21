We must split distinct positive integers into two non-empty disjoint groups whose products both equal `target`. Products reach 10^15, so blind multiplication is dangerous, but the array has at most 12 elements - small enough to enumerate every split.

## The key observation

A split into two groups is exactly a choice of one group - a subset - because the other group is its complement. There are `2^n <= 4096` subsets, and for each we can multiply the chosen and unchosen elements and compare both products to `target`.

## Approach

- For every mask from 0 to 2^n - 1, multiply the elements whose bit is set into x and the rest into y.
- If `x == target` and `y == target`, return true.
- Return false.

Most references stop multiplying a side once it exceeds `target`, because products only grow and a 12-element product can overflow 64 bits - `100^12` is far beyond it - while `target` itself fits comfortably (hence 64-bit or big-integer types in the signatures).

```text
for mask in 0 .. 2^n - 1:
    x = 1; y = 1
    for j in 0 .. n - 1:
        if mask has bit j: x *= nums[j]
        else: y *= nums[j]
        if x > target or y > target: break
    if x == target and y == target: return true
return false
```

Every split assigns each element to exactly one group, so it corresponds to exactly one mask (and its complement, which is checked too - harmless), and the loop checks all masks, so it finds a split whenever one exists. Non-emptiness needs no extra test: an empty group has product 1, so both products could equal target only with target = 1 and every element equal to 1 - impossible for at least three distinct positive integers. As a quick necessary condition, the product of the whole array must be target².

## Complexity

- **Time:** `O(n * 2^n)` - at most 12 * 4096 multiplications.
- **Space:** `O(1)` beyond the input (mask and two products).

## Edge cases

- `target = 1`: impossible, since at least two distinct elements are greater than 1.
- An element larger than target: any mask containing it exceeds target, which the early break handles.
- Products beyond 64 bits: the early break is what keeps fixed-width integer references safe.
- n = 3: each mask and its complement give the same split.
- No split: returns false.
