Swaps are allowed between values whose difference is at most `limit`, and we can repeat them, so what matters is which values are connected through chains of allowed swaps - not just which pairs differ by at most `limit` directly. For example, with `[1, 4, 7]` and `limit = 3`, 1 and 7 are never swapped directly, but every value can reach every other through a chain, so the whole array can be rearranged. The naive trap is grouping only equal or directly comparable values, or sorting globally when a gap larger than `limit` blocks a swap.

## Approach

- Sort all indices by their value.
- In that sorted order, split into maximal blocks where each consecutive value differs by at most `limit`. Each block is one connected component: everything inside can be permuted freely, nothing can cross a gap larger than `limit`.
- Within a block, sort the original indices and assign the block's values in increasing order: smallest value to smallest position.

```text
idx = indices 0..n-1 sorted by nums value
ans = array of n
i = 0
while i < n:
    j = i + 1
    while j < n and nums[idx[j]] - nums[idx[j - 1]] <= limit:
        j += 1
    positions = sorted(idx[i..j-1])
    for k in 0..(j - i - 1):
        ans[positions[k]] = nums[idx[i + k]]
    i = j
return ans
```

Two values can be exchanged in one swap exactly when their difference is at most `limit`; if it is, every consecutive gap between them in sorted order is at most that difference, so they lie in the same block. Conversely, inside a block the sorted values form a chain of allowed swaps, and transpositions along a connected chain generate every permutation of the block's values among its positions. So the reachable arrays are exactly those that permute values within each block's position set. For the lexicographically smallest one, each position should get the smallest value that can reach it: sorting positions and values independently in each block is the greedy optimum, and blocks are independent because their position sets are disjoint.

## Complexity

- **Time:** `O(n log n)` - sorting indices, plus sorting inside each block.
- **Space:** `O(n)` for the index and answer arrays.

## Edge cases

- `limit` at least the overall range: one block, the fully sorted array.
- `limit` smaller than every gap: no swaps, the array is returned unchanged.
- Duplicates: equal values differ by 0 and are always connected.
- `n = 1`: the single block is trivially sorted.
- `limit = 0`: only equal values can swap, so the array stays as it is.
