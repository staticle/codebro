We need four distinct indices and the largest possible `(nums[w] * nums[x]) - (nums[y] * nums[z])`. Every value is positive and the array has up to `10^4` entries, so a 32-bit product of two values (`10^8`) and the difference still fit comfortably. The naive trap is trying all ordered quadruples: `O(n^4)`, about `10^16` operations at the limit. The constraint that matters is that the two pairs are independent - nothing couples the choice of the pair being added to the choice of the pair being subtracted except index disjointness.

## The key observation

To maximize a difference `P - Q`, maximize `P` and minimize `Q` separately. Over all pairs of distinct indices, the largest product comes from the two largest values and the smallest product from the two smallest values. Since `n >= 4`, the four indices involved are automatically distinct. This "two largest" argument needs non-negative values: with negatives, two large negative numbers can also give a large product. The constraints guarantee `nums[i] >= 1`, and the C reference's scan, initialized with sentinels `0` and `10^9`, relies on the same fact.

## Approach

Sort the array, then read the four extremes off the ends. The C reference avoids sorting and finds the same four values in one pass, tracking the two largest and two smallest seen so far.

```text
sort nums ascending
n = length(nums)
return nums[n-1] * nums[n-2] - nums[0] * nums[1]
```

For any four distinct indices, the product of the two values used in the positive pair is at most the product of the two largest elements, because no pair of distinct array values can beat the top two for non-negative numbers. The product being subtracted is at least the product of the two smallest. So no quadruple beats the extreme one, and the extreme quadruple is legal because `n >= 4`. The one-pass variant maintains exactly these four order statistics: every new value either displaces the largest, the second largest, or one of the two smallest, and the final values equal `nums[n-1], nums[n-2], nums[0], nums[1]`.

## Complexity

- **Time:** `O(n log n)` for the sort, or `O(n)` for the four-extremes scan.
- **Space:** `O(1)` extra beyond the input.

## Edge cases

- `n = 4`: exactly one choice of four indices; the formula returns it.
- Duplicate values: indices are distinct even when values repeat; sorting keeps separate positions.
- All elements equal: both products are equal, difference 0.
- `nums[i] = 10^4`: products reach `10^8`, safely inside a signed 32-bit integer.
