Given a binary array and an integer `k`, flip at most `k` zeros to ones and return the length of the longest resulting run of ones. Equivalently, find the longest subarray containing at most `k` zeros; the array can have `10^5` elements. The naive traps are checking every subarray (`O(n^2)`) or trying all subsets of zeros to flip. Binary search on the length with prefix sums is correct but heavier than needed - a sliding window answers it in one pass.

## Approach

1. Keep a window `[l, r]` and `zeros`, the number of zeros inside it.
2. Move `r` one step at a time; add 1 to `zeros` when `nums[r]` is 0.
3. If `zeros > k`, remove `nums[l]` from the window - subtract 1 if it is 0 - and increment `l` once.
4. The window length never decreases. At the end return `n - l`.

```text
longestOnes(nums, k):
    l = 0
    zeros = 0
    for r in 0..n-1:
        if nums[r] == 0:
            zeros += 1
        if zeros > k:
            if nums[l] == 0:
                zeros -= 1
            l += 1
    return n - l
```

Why one `if` and not a `while`: when `[l, r]` holds `k + 1` zeros, no valid window ending at `r` can start at `l` or earlier, since it would contain all `k + 1`. So the best length ending at `r` is at most the previous best, and shifting by one keeps the window's length equal to the best answer so far. The window may temporarily hold more than `k` zeros, but its length is still the maximum valid length seen.

More precisely, let `A_r` be the maximum length of a subarray with at most `k` zeros within the prefix `0..r`, and `L_r` the window length after step `r`. Claim `L_r = A_r`, by induction. Note `A_r <= A_{r-1} + 1`, since dropping the last element of a valid window leaves a valid one. If the window after adding `r` has at most `k` zeros, it is valid and `L_r = L_{r-1} + 1 = A_{r-1} + 1`, while `A_r` cannot be larger, so equality holds. If it has `k + 1` zeros, then `A_r = A_{r-1}`: any valid window of length greater than `L_{r-1}` ending at `r` would start at or before the old `l` and contain those `k + 1` zeros, and longer ones contain it too. The shift gives `L_r = L_{r-1} = A_{r-1}`. Hence `n - l = L_n` is the answer.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the window at most once.
- **Space:** `O(1)` - two pointers and a zero counter.

## Edge cases

- `k = 0`: the longest run of ones.
- `k` at least the number of zeros: `n`.
- All zeros: `min(k, n)`.
- All ones: `n`.
- Zeros at both ends: the window simply slides past them.
