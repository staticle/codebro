Given distinct integers, return the lexicographically largest contiguous subarray of length `k`. The naive trap is to generate every window and compare element by element - `O(nk)` - or to sort values and lose contiguity. What matters is that the first differing element decides the comparison, so a window is beaten as soon as its first element is smaller.

## The key observation

With distinct values, no two valid windows start with the same element. So the largest window is simply the one starting at the maximum element among the valid start indices `0 .. n-k` - starts beyond `n-k` would not have room for `k` elements.

## Approach

1. Scan `nums[0 .. n-k]` and remember the index `j` of the largest value.
2. Return `nums[j .. j+k-1]`.

```text
largestSubarray(nums, k):
    j = 0
    for i in 1 .. nums.length - k:
        if nums[i] > nums[j]:
            j = i
    return nums[j .. j+k-1]
```

For two windows starting at `i1 < i2`, compare their first elements: if they differ, the larger first element makes the larger window, and if they were equal the windows could still differ later - but distinctness rules that out. Therefore maximizing over windows reduces to maximizing their first elements. The scan considers exactly the feasible starts, and slicing at `j` keeps the window contiguous and in order.

## Complexity

- **Time:** `O(n)` - one pass over the feasible starts, plus `O(k)` to copy the answer.
- **Space:** `O(k)` for the returned subarray; the scan itself needs `O(1)` extra.

## Edge cases

- `k = 1`: the window is the single maximum element.
- `k = n`: the only window is the whole array.
- The maximum at index `n-k`: the last valid window.
- Duplicates (the follow-up): distinctness is essential - equal first elements force a deeper comparison, and the simple scan can pick the wrong tie.
