You may swap adjacent elements only when they have the same number of set bits, and the question is whether the array can be sorted. With `n <= 100` a brute-force search over reachable permutations is tempting and unnecessary. The trap is to check only that each element can reach its sorted position in isolation - swaps are constrained by who is adjacent to whom, and equal-popcount blocks cannot exchange elements across their boundaries.

## The key observation

Look at maximal contiguous blocks of elements with the same popcount. Inside a block every adjacent pair is swappable, so the block's elements can be permuted arbitrarily (bubble sort within the block). Nothing can ever cross a block boundary. Therefore the array can be sorted exactly when the blocks, in their fixed order, have non-overlapping value ranges: every value in an earlier block must be at most every value in a later block.

## Approach

- Scan left to right, grouping the maximal run starting at `i` of elements with the same popcount as `nums[i]`.
- While grouping, track the run's minimum `mi` and maximum `mx`.
- Let `preMx` be the maximum of the previous run. If `preMx > mi`, return false.
- Otherwise set `preMx = mx` and continue from the end of the run.
- Return true after the last run.

```text
preMx = 0
i = 0
while i < n:
    cnt = popcount(nums[i])
    j = i + 1
    mi = mx = nums[i]
    while j < n and popcount(nums[j]) == cnt:
        mi = min(mi, nums[j])
        mx = max(mx, nums[j])
        j += 1
    if preMx > mi: return false
    preMx = mx
    i = j
return true
```

If `preMx > mi`, some element of an earlier block is larger than one in the current block, and they can never be swapped past each other, so no reachable permutation is sorted. Conversely, if every consecutive check passes, each block's range lies entirely below the next block's range; sorting each block internally (reachable via allowed adjacent swaps) yields a globally sorted array. `preMx` is the maximum of the previous block, and because every earlier check passed, block maxima are non-decreasing, so it is also the global maximum so far - the invariant that makes the one-variable comparison sufficient.

## Complexity

- **Time:** `O(n)` - each element is inspected once when its block is formed.
- **Space:** `O(1)` extra.

## Edge cases

- One element, or an already sorted array: true.
- All popcounts equal: the whole array is one block and can be freely permuted, so the answer is always true.
- `[3, 16, 8, 4, 2]`: `3` (two bits) forms a block alone, then the one-bit block has minimum `2 < 3`, so false.
- Values up to `2^8`: popcount is cheap and bounded, but the algorithm never depends on that bound.
