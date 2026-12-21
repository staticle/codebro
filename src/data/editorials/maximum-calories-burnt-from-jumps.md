You must visit every block exactly once, starting from the ground at height 0, and each jump from `a` to `b` burns `(a - b)^2` calories. With `n` up to `10^5`, the trap is thinking about all `(n+1)!` visiting orders or trying dynamic programming over subsets - the squared cost makes nearby blocks cheap and far jumps expensive, which points straight at a greedy that keeps every jump as long as possible.

## The key observation

After sorting the heights, the best tour is a zigzag between the extremes of what remains: from the ground go to the largest block, drop to the smallest, climb to the second largest, and so on. At every step the current position sits at one end of the remaining height range, so jumping to the opposite end makes that step's distance as large as possible - and with squared costs, long jumps dominate the total.

## Approach

1. Sort `heights` ascending.
2. Keep `pre` = the height you last stood on (starting at 0, the ground), and two pointers `l = 0`, `r = n - 1` over the sorted array.
3. While `l < r`: jump from `pre` up to `heights[r]`, adding `(heights[r] - pre)^2`, then jump down to `heights[l]`, adding `(heights[l] - heights[r])^2`. Set `pre = heights[l]` and move both pointers inward.
4. After the loop, add the final jump `(heights[r] - pre)^2`. For odd `n` this covers the one remaining middle block; for even `n` the pointers have crossed and the term is `0`.

```text
sort heights ascending
ans = 0; pre = 0; l = 0; r = n - 1
while l < r:
    ans += (heights[r] - pre)^2    # ground/previous low to current maximum
    ans += (heights[l] - heights[r])^2   # maximum down to current minimum
    pre = heights[l]
    l += 1; r -= 1
ans += (heights[r] - pre)^2        # final block for odd n
return ans
```

Correctness follows from the invariant that at each iteration the unvisited blocks form the contiguous sorted window `[l, r]` and the tour stands at `heights[l]` (or at the ground before the first jump). The next-largest available jump is always to `heights[r]`, and from there the next-shortest-remaining end is `heights[l]`; visiting the extremes in this alternating order uses every block exactly once and realizes the greedy choice at each step, which the exchange argument for maximizing a sum of squared consecutive differences confirms is optimal. The closing term after the loop is the last edge of the path, so every jump of the tour is counted exactly once.

## Complexity

- **Time:** $O(n \log n)$ for the sort; the two-pointer pass is $O(n)$.
- **Space:** $O(1)$ extra beyond the sorted array.

## Edge cases

- `n == 1`: the loop never runs; the answer is `heights[0]^2`.
- All heights equal: every inter-block jump costs 0; only the ground jump contributes.
- Duplicates in general: equal heights at the pointers contribute 0-cost jumps, which the loop handles naturally.
- Overflow: differences reach $10^5$, so squares reach $10^{10}$ and the total about $10^{15}$ - accumulate in 64-bit integers.
- Heights are at least 1, so the first jump from the ground is never trivial.