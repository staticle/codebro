Two equal-length arrays where every element of `nums1` was shifted by the same integer `x` to produce `nums2` as a multiset; return `x`. The arrays are small (length at most 100), so the naive approach - try each candidate `x`, sort, compare - passes, but there is a one-line invariant that removes the search entirely.

## The key observation

Adding the same `x` to every element preserves order. So the smallest element of `nums1` maps to the smallest element of `nums2`, and `x = min(nums2) - min(nums1)`. The problem guarantees a consistent `x` exists, so this candidate is the answer rather than just a candidate.

## Approach

The reference computes the minimum of each array and subtracts: a single scan of each, `O(n)` time and `O(1)` extra space. C++ uses `*min_element`, Java uses `Arrays.stream(...).min()`, Python the built-in `min`.

```text
return min(nums2) - min(nums1)
```

If `nums1 + x` equals `nums2` as multisets, the minimum of the left side is `min(nums1) + x` and the minimum of the right side is `min(nums2)`, so they must satisfy `min(nums2) = min(nums1) + x`. Hence the returned value is forced. Sorting both arrays and comparing them pairwise would also work, but it does more work for the same information: the shift is already pinned down by a single order statistic. The guarantee says some `x` makes the arrays equal, so the forced value is that `x` - duplicates, negative shifts and already-equal arrays are all covered by the same argument.

## Complexity

- **Time:** `O(n)` - one pass over each array.
- **Space:** `O(1)`.

## Edge cases

- Negative `x`: e.g. `nums1 = [10]`, `nums2 = [5]` gives `-5`.
- `x = 0`: both minima are equal.
- Duplicate values: the minimum is still a value of the array, so the argument is unchanged.
- Length one: the only elements are the minima.
