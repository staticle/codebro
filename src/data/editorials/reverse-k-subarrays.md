You are given an array `nums` of length `n` (`n <= 1000`) and an integer `k` that divides `n`. Partition the array into `k` contiguous blocks of equal length `m = n / k`, reverse each block, and return the result. The problem is deliberately small, and the trap is over-thinking it: there is no optimization to find, only a faithful simulation of the described partition. Trying to build the answer with clever index arithmetic, or to "undo" the reversals afterwards, only adds bug surface.

## Approach

1. Compute the block length `m = n / k`.
2. Walk the array in steps of `m`. For each block starting at `i`, reverse `nums[i .. i + m - 1]` in place: swap `nums[i + t]` with `nums[i + m - 1 - t]` for `t` up to half the block, or use a slice reversal.
3. Return `nums`.

```text
reverseSubarrays(nums, k):
    m = len(nums) / k
    for i = 0, m, 2m, ... while i < n:
        reverse nums[i .. i + m - 1] in place
    return nums
```

The blocks are disjoint and cover the whole array, so every element belongs to exactly one block and is moved only by that block's reversal. In-place two-pointer swapping is the standard reversal permutation, so after the loop each block holds its elements in reverse order and nothing else has changed. The guarantee that `n` is divisible by `k` makes the last block exactly `m` long, so no partial block is ever touched and the loop never reads past the end.

## Complexity

- **Time:** `O(n)` - every element is visited once, once per block reversal.
- **Space:** `O(1)` extra for the in-place version; `O(n)` if a copy is made first.

## Edge cases

- `k == 1`: the whole array is reversed.
- `k == n`: every block has length 1, so the array is unchanged.
- `n == 1`, `k == 1`: unchanged.
- Duplicate values: reversal is positional; values are irrelevant.
- `m == 1` with `k < n`: identical to `k == n`.