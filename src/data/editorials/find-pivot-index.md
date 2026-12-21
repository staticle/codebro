Return the leftmost index where the sum of the values strictly to its left equals the sum strictly to its right, or -1. The empty side of an edge index has sum zero. The constraint that matters is that values may be negative, so the difference between the two sides does not move monotonically as the index advances: a sliding window that expands while the difference has one sign and shrinks while it has the other is simply wrong. The naive trap is recomputing both sums for every index, which is $O(n^2)$, or assuming monotonicity to get $O(n)$ incorrectly.

## Approach

Maintain both sums incrementally in a single left-to-right sweep:

- Compute `right` as the total of the array and set `left = 0`.
- For each index `i`, first remove `nums[i]` from `right`, so `right` is now the sum of everything strictly after `i`.
- If `left == right`, return `i`.
- Otherwise add `nums[i]` to `left` and continue.
- Return -1 if the sweep finishes.

```text
left = 0
right = sum(nums)
for i, x in enumerate(nums):
    right -= x
    if left == right:
        return i
    left += x
return -1
```

Before each iteration, `left` is the sum of `nums[0..i-1]` and `right` is the sum of `nums[i..n-1]`. Subtracting `nums[i]` makes `right` the sum of `nums[i+1..n-1]`, so the equality test is exactly the pivot condition at `i`, with `nums[i]` excluded from both sides. The edges fall out of the invariant: at `i = 0`, `left` is the empty sum 0, and at the last index `right` is 0. Returning immediately on the first match gives the leftmost pivot, and reaching the end means none exists. The sweep is correct for negative values because it never relies on the sums being ordered - it just compares them.

## Complexity

- **Time:** $O(n)$ - one pass after one sum.
- **Space:** $O(1)$ - two running sums.

## Edge cases

- A single element: index 0 is a pivot (both sides empty), so it returns 0.
- `[1,2,3]`: no pivot, returns -1.
- `[2,1,-1]`: index 0 works because $1 + (-1) = 0$.
- Negative values and zeroes need no special cases.
- The largest possible total is $10^4 \cdot 1000 = 10^7$, which fits comfortably in 32-bit arithmetic.
- An index whose left and right sums are both zero is still a valid pivot; the first such index wins.
