Given `nums` of length at most 100 with values at most 100, and `1 <= k <= n`, return the absolute difference between the sum of the `k` largest elements and the sum of the `k` smallest elements. The trap is reaching for heaps or partial selection machinery when the whole array is small enough to sort, and forgetting that the two slices may overlap when `k > n / 2`.

## Approach

Sort the array ascending, then subtract the sum of the first `k` entries from the sum of the last `k` entries.

```text
sort nums ascending
return sum(nums[n-k .. n-1]) - sum(nums[0 .. k-1])
```

After sorting, the last `k` entries are exactly the `k` largest elements and the first `k` are exactly the `k` smallest, counted as multisets with duplicates included. Because `k <= n`, both slices are well-defined ranges; when `k > n / 2` they overlap, which is harmless - the two sums are still the requested ones, as in the guarantee that a single element can be both largest and smallest. Term-by-term, each entry of the top slice is at least the corresponding entry of the bottom slice after sorting, so the difference is never negative and the absolute value is redundant.

## Complexity

- **Time:** `O(n log n)` for the sort, which is trivial at `n <= 100`.
- **Space:** `O(1)` beyond the sort's own storage.

## Edge cases

- `k = n`: both slices cover the entire array, so the difference is `0`.
- `k = 1`: reduces to max minus min.
- All elements equal: both sums are equal, answer `0` (e.g. `[100], k = 1`).
- Duplicates inside the top or bottom `k`, e.g. `[2, 2], k = 1`: answer `0`.
- `n = 1`: the single element is both largest and smallest, answer `0`.
- Overlapping slices when `k > n / 2`, e.g. `[5, 2, 2, 4], k = 3`: sums are `11` and `11`, answer `0`.