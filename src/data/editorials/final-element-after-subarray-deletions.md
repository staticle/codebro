Two players alternately delete any contiguous subarray whose length is strictly less than the current array length `m`; the last remaining element is the result, with Alice maximizing and Bob minimizing. The game looks like it needs DP over subarray states, but the rule "length `< m`" makes a single move decisive, and the reference solution is a one-liner.

## The key observation

Deleting a contiguous block leaves a prefix concatenated with a suffix. To leave exactly one element, the block must have length `m - 1`, and there are only two such choices that leave a single survivor: everything after the first element, or everything before the last. So one move of length `m - 1` ends the game immediately with either the current first or current last element - and Alice moves first.

## Approach

Return `max(nums[0], nums[-1])`. For `n >= 2`, Alice deletes the appropriate block of length `n - 1` on her very first move and keeps whichever end holds the larger value; Bob never gets a turn. For `n = 1` the game is already over, and both ends are the same element, so the same expression covers it.

```text
return max(nums[0], nums[-1])
```

The invariant that pins the answer: after any legal move that ends the game, the survivor is the first or last element of the array as it stood before that move, and the first such move is Alice's from the original array. Alice can always achieve `max(nums[0], nums[-1])` by deleting `nums[1..n-1]` or `nums[0..n-2]` (both have length `n - 1 < n`), and she can never exceed it, since no single move leaves any other element. No recursion, no game tree, no state over subarrays.

## Complexity

- **Time:** $O(1)$ - only the two endpoints are examined.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: the single element is the answer with no moves possible.
- `n = 2`: the answer is the larger of the two elements.
- Increasing or decreasing arrays: the maximum sits at an end, so the formula picks it (`[1, 5, 2]` gives 2, matching deleting the middle block `[1, 5]`).
- Equal endpoints: either choice yields the same value.