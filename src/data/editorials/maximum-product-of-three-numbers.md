Find three numbers in the array whose product is as large as possible. The array can have up to `10^4` elements and values from `-1000` to `1000`. Enumerating triplets is `O(n^3)` - far too slow at the limit - and the obvious shortcut, taking the three largest values, is wrong: two large negatives multiplied by the largest positive can beat any all-positive triple. For example, `[-10, -10, 1, 2, 3]` gives `300` from `-10 * -10 * 3`, while the three largest give `6`. Sorting is the constraint that matters: after it, the answer must be one of two triples.

## The key observation

After sorting ascending, consider the sign of the optimal product. If it is positive, either all three factors are positive - then the three largest values are best - or two are negative and one positive - then the two most negative values give the largest magnitude, paired with the largest value. If no positive product exists, the array either has no positive number or all products are negative; the three largest values then give the least-negative (largest) product. In every case the optimum is either the last three elements or the first two plus the last.

## Approach

- Sort `nums` ascending.
- Compute `a = nums[n-1] * nums[n-2] * nums[n-3]` - the three largest.
- Compute `b = nums[n-1] * nums[0] * nums[1]` - the largest times the two smallest.
- Return `max(a, b)`.

```text
sort(nums)
n = len(nums)
a = nums[n-1] * nums[n-2] * nums[n-3]
b = nums[n-1] * nums[0] * nums[1]
return max(a, b)
```

The two candidates cover the case analysis exactly: a positive optimum uses either the top three or the bottom two plus the top one, and a negative optimum is dominated by the top three. Nothing else can win, because any other triple can be improved by swapping one of its elements for a more extreme value in the same sign direction.

The invariant is that after sorting, `a` is the maximum product among triples of indices within the top three and `b` the maximum among triples containing the two smallest and the largest. For any triple, if it has zero or one negative, its product is at most `a`; if it has two negatives, its magnitude is at most `b` (both negatives are at least as large in magnitude as the two smallest, and the positive is at most the largest); three negatives are covered by `a` being the least negative. Hence the maximum of `a` and `b` is the global maximum.

## Complexity

- **Time:** `O(n log n)` for the sort - the products are constant work.
- **Space:** `O(1)` extra (the reference sorts in place).

## Edge cases

- Exactly three elements: both formulas coincide with the only triple.
- All negative, e.g. `[-5, -4, -3, -2]`: `a = -24` beats `b = -40`, returning the least-negative product.
- Two negatives and a positive: `b` wins, e.g. `[-10, -10, 1, 2, 3]` returns `300`.
- Zeros: `[0, 0, 0]` returns `0`, and `[0, 1, 2]` returns `0` - both candidates are `0`.
- One negative: `a` wins, e.g. `[-1, 2, 3, 4]` returns `24`.
- Duplicate values: sorting keeps them adjacent and the formulas are unaffected.
- Large magnitudes: `1000^3 = 10^9` fits comfortably in 32-bit signed range.
