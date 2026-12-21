One operation replaces any subarray by its maximum, and the goal is the largest possible final array length while the result is non-decreasing. With up to 2 * 10^5 elements, simulating operations is hopeless, and so is the tempting "longest non-decreasing subsequence" idea: for `[3, 1, 2]` the LNDS has length 2, but no operation sequence leaves two elements - merging `[3, 1]` gives `[3, 2]` and merging `[1, 2]` gives `[3, 2]`, both decreasing, so the true answer is 1. The right view is a scan.

## The key observation

After any sequence of operations, the final array is the sequence of maxima of a partition of `nums` into contiguous blocks, and those maxima must be non-decreasing. Conversely, any such partition is reachable: merge each block into its maximum. So we want the maximum number of blocks in a partition whose block maxima are non-decreasing. Scanning left to right, an element can start a new block exactly when it is at least every element seen so far - that is, when it is at least the running maximum.

## Approach

- Keep `mx`, the running maximum, and `ans`, the number of blocks kept.
- For each `x`: if `x >= mx`, keep it as its own block (`ans += 1`) and set `mx = x`. Otherwise it must be absorbed into the current block, so do nothing.
- Return `ans`.

```text
ans = 0
mx = 0
for x in nums:
    if x >= mx:
        ans += 1
        mx = x
return ans
```

The invariant is that after a prefix, `ans` is the optimal block count for that prefix and `mx` is the maximum of the prefix, which is also the last kept value. For a new `x >= mx`: any partition of the longer prefix has at most `ans + 1` blocks, since deleting `x` from its block leaves a valid partition of the shorter prefix (or one fewer block if that block was just `x`); and `ans + 1` is attainable by splitting `x` off, because the previous last block maximum is at most `mx <= x`. For `x < mx`: merging `x` into the last block never breaks non-decreasing order, so the optimum does not decrease, while deleting `x` from any partition of the longer prefix gives one of the shorter prefix with the same count, so it does not increase either. Hence keeping exactly the running maxima is optimal. Equal values are kept because a block of equal maxima is still non-decreasing.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)` - only two counters.

## Edge cases

- Already non-decreasing, e.g. `[1, 2, 3]`: every element is kept, answer `n`.
- Strictly decreasing, e.g. `[5, 4, 3]`: only the first survives, answer `1`.
- All equal: `>=` keeps all of them, answer `n`.
- Single element: answer `1`.
- `[4, 2, 5, 3, 5]`: kept values are `4, 5, 5` (the trailing `5` equals the running max), answer `3`.
- `[3, 1, 2]`: answer `1`, the LNDS counterexample.
