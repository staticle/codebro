Count index pairs `(i, j)` with `i < j` and `nums[i] + nums[j] < target`. With `n <= 50`, the $O(n^2)$ double loop is perfectly acceptable, but the reference does something better: sort and binary search, for `O(n log n)`. The traps are counting both orders of the same pair, using `<=` instead of the strict comparison, and searching the entire array instead of only the indices before `j`.

## Approach

1. Sort `nums` ascending.
2. For each index `j`, the valid partners are exactly the `i < j` with `nums[i] < target - nums[j]`.
3. In sorted order those form a prefix, so binary search the first position `pos` with `nums[pos] >= target - nums[j]`, restricted to `[0, j)`.
4. Add `pos` to the answer and continue.

```text
sort(nums)
ans = 0
for j in 0 .. n-1:
    pos = lower_bound(target - nums[j], 0, j)
    ans += pos
return ans
```

For a fixed `j`, sortedness gives `nums[i] < target - nums[j]` for all `i < pos` and `nums[i] >= target - nums[j]` for all `i >= pos`, so `pos` is exactly the number of partners `i < j` that form a valid pair with `j`. Summing over `j` counts every unordered pair exactly once, at its larger index. Sorting permutes the array, but the pair count depends only on the multiset of values - each unordered index pair maps to a pair of values - so the permutation does not change the total.

## Complexity

- **Time:** `O(n log n)` - the sort dominates the `O(log j)` search per index.
- **Space:** `O(1)` extra when sorting in place (`O(n)` if a copy is sorted), plus the sort's recursion.

## Edge cases

- `n = 1`: no pairs, answer 0.
- Every pair valid (very large target): the answer is `n(n-1)/2`, at most 1225, which fits easily in an int.
- No pair valid (very small target): 0.
- Duplicates: pairs are index pairs, so equal values at different indices are counted separately.
- Negative values and negative target: sorting and the strict comparison are unaffected.
- Sum exactly equal to `target`: excluded, because `lower_bound` stops at the first element that is not strictly smaller.
