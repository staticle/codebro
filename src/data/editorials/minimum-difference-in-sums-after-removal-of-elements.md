The array has `3 * n` elements: remove exactly `n`, then split what remains - in original order - into a first block of `n` and a second block of `n`, minimizing `sum_first - sum_second`. With `n` up to 10^5, there are `C(3n, n)` removal choices, so enumerating subsequences or running a DP over removed elements is hopeless. The useful structure is that the two blocks never interleave.

## The key observation

After `n` removals the surviving elements keep their relative order, so there is a boundary index `i` with `n <= i <= 2n`: the first part's `n` elements come from `nums[0..i-1]`, the second part's `n` from `nums[i..3n-1]`, and exactly `n` elements are removed. For a fixed boundary the two choices are independent: to minimize the difference we want the smallest possible sum of `n` elements in the prefix and the largest possible sum of `n` elements in the suffix.

## Approach

- `pre[i]`, for `i = n..2n`: the minimum sum of `n` elements chosen from `nums[0..i-1]`. Scan left to right with a max-heap holding the `n` smallest elements seen: add each element, and when the heap exceeds `n`, pop the largest and subtract it from the running sum.
- `suf[i]`, for the needed range `i = n+1..2n+1`: the maximum sum of `n` elements chosen from `nums[i..3n-1]`. Symmetrically, scan right to left with a min-heap holding the `n` largest elements.
- Answer: `min(pre[i] - suf[i+1])` over `i = n..2n`.

```text
n = len(nums) // 3
heap = max-heap, s = 0
for i = 1..2n:
    s += nums[i-1]; push nums[i-1]
    if |heap| > n: s -= pop largest
    pre[i] = s

heap = min-heap, s = 0
for i = 3n down to n+1:
    s += nums[i-1]; push nums[i-1]
    if |heap| > n: s -= pop smallest
    suf[i] = s

return min(pre[i] - suf[i+1] for i = n..2n)
```

For any removal and split, take `i` as the boundary: the first part lies in the prefix, the second in the suffix, so `sum_first >= pre[i]` and `sum_second <= suf[i+1]`, giving `sum_first - sum_second >= pre[i] - suf[i+1] >= answer`. Conversely, for each `i` we can realize both extremes at once: keep the `n` smallest prefix elements and the `n` largest suffix elements, and remove the remaining `(i - n) + (2n - i) = n` elements. That is a legal configuration whose difference is exactly `pre[i] - suf[i+1]`. Hence the minimum over `i` is exactly the optimum.

## Complexity

- **Time:** `O(n log n)` - about `4n` heap pushes, each `O(log n)`.
- **Space:** `O(n)` for the heaps and the two prefix/suffix arrays.

## Edge cases

- `n = 1`: one element removed, one kept per part.
- All elements equal: every difference is 0.
- `i = n` or `i = 2n`: one side takes exactly the only `n` elements it has.
- Duplicates: heaps hold values, not indices, and each element is pushed once.
- The difference can be negative (example 1 returns -1), and sums reach `2 * 10^5 * 10^5`, so 64-bit arithmetic is required - Java returns `long`.
