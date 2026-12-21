You must find the longest strictly alternating subarray (`<` then `>` then `<`, or `>` then `<` then `>`) after removing at most one element from `nums`. With `n` up to 10^5, testing every pair of endpoints with and without a removal is quadratic, and a greedy walk that stops at the first broken comparison fails when a removal could bridge two runs. The reference computes four linear DP arrays.

## The key observation

Think of the array as a sequence of adjacent comparisons, each up, down, or equal; an alternating subarray is a run of strictly alternating comparisons. Removing element `i` stitches the comparison sequences around it, and the stitch only works when `nums[i-1] != nums[i+1]`. Tracking runs by direction - ending at `i` with last comparison up/down (`l1`, `l2`) and starting at `i` with first comparison up/down (`r1`, `r2`) - makes both the no-removal and removal cases linear.

## Approach

1. Forward pass: `l1[i] = l2[i-1] + 1` when `nums[i-1] < nums[i]`, `l2[i] = l1[i-1] + 1` when `nums[i-1] > nums[i]`; equal neighbors reset both to 1. Take the best so far.
2. Backward pass mirrors this to build `r1` and `r2`.
3. Merge pass: for each interior `i`, if `nums[i-1] < nums[i+1]` the bridging comparison is up, so the left run must end down and the right must start down: `l2[i-1] + r2[i+1]`. If `nums[i-1] > nums[i+1]`, symmetric: `l1[i-1] + r1[i+1]`.

```text
for i in 1..n-1:                       # forward
    if nums[i-1] < nums[i]: l1[i] = l2[i-1] + 1
    elif nums[i-1] > nums[i]: l2[i] = l1[i-1] + 1
    ans = max(ans, l1[i], l2[i])
for i in n-2..0:                       # backward
    if nums[i+1] > nums[i]: r1[i] = r2[i+1] + 1
    elif nums[i+1] < nums[i]: r2[i] = r1[i+1] + 1
for i in 1..n-2:                       # merge across removed nums[i]
    if nums[i-1] < nums[i+1]: ans = max(ans, l2[i-1] + r2[i+1])
    elif nums[i-1] > nums[i+1]: ans = max(ans, l1[i-1] + r1[i+1])
return ans
```

The DP invariant is exact alternation: `l1[i]` counts the longest run ending at `i` whose last comparison is up, and extending it requires the previous comparison to be down, hence `l2[i-1] + 1`. The no-removal answer is covered by the forward pass because every alternating subarray ends somewhere. The merge pass covers removals: when `nums[i-1]` and `nums[i+1]` are equal, no chain of strict comparisons can cross the gap, and skipping those `i` is correct; the two sums count elements on both sides of `i` without double counting. Removing an endpoint merely truncates the array, which the no-removal maximum already covers.

## Complexity

- **Time:** $O(n)$ - three linear passes.
- **Space:** $O(n)$ for the four arrays.

## Edge cases

- Equal adjacent values break every run; both DP arrays reset to 1.
- Strictness matters: `[100000, 100000]` yields 1.
- `n = 2`: the answer is 2 when the values differ, 1 otherwise.
- Bridges across equal neighbors are correctly skipped in the merge pass.