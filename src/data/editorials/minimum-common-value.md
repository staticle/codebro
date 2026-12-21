Two arrays are sorted in non-decreasing order; return the smallest integer present in both, or `-1`. Lengths reach `10^5`, so nested loops are `O(m n)` - far too slow - and a hash set costs `O(m + n)` extra space while throwing away the sortedness.

## The key observation

With both arrays sorted, compare their current fronts. If `nums1[i] < nums2[j]`, then `nums1[i]` is smaller than every element still remaining in `nums2`, so it cannot be common and can be discarded. Symmetrically, if `nums1[i] > nums2[j]`, discard `nums2[j]`. An equality is a common value, and since nothing smaller remains in either array, it is the smallest one.

## Approach

Walk both arrays with two pointers, advancing only the pointer at the smaller value, and return on the first equality. If either array is exhausted first, no common value exists.

```text
i = 0; j = 0
while i < len(nums1) and j < len(nums2):
    if nums1[i] == nums2[j]: return nums1[i]
    if nums1[i] < nums2[j]: i += 1
    else: j += 1
return -1
```

Invariant: every element already passed by either pointer has been shown not to be common, and all remaining elements are at least the current fronts. When `nums1[i] < nums2[j]`, `nums1[i]` is strictly smaller than every remaining element of `nums2` (because `nums2` is sorted), and all earlier `nums2` elements were already discarded, so it cannot be common; discarding it is safe. The symmetric case holds for `nums2[j]`. On equality the value is common, and it is the minimum: both pointers only move forward, so every value discarded so far was proven non-common, and every value still remaining in either array is at least the match. If a pointer runs off the end, the remaining elements of the other array exceed everything left in the exhausted one, so no common value remains.

## Complexity

- **Time:** `O(m + n)` - each pointer advances at most the length of its array.
- **Space:** `O(1)` beyond the inputs.

## Edge cases

- No common value: one pointer exhausts its array, return `-1`.
- Common at index 0 of both: returned immediately.
- Duplicates: `[1,1,1]` and `[1,2]` return `1`; a duplicate is discarded only while it is smaller than the other front.
- Very different lengths: the long array's tail is never visited once the short one ends.
- One array entirely smaller than the other: all of it is discarded.
- Single-element arrays: one comparison decides.
