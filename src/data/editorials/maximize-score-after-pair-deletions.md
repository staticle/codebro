You are given an integer array `nums`. While it has more than two elements you must remove one of three pairs - first two, last two, or first and last - and add the removed pair's sum to your score. Maximize the final score. With `n` up to `10^5` and negative values allowed, the greedy "always remove the biggest available pair" is wrong, and interval DP over all remaining subarrays is `O(n^2)` and unnecessary.

## The key observation

Each operation removes exactly two elements, so there are `floor(n/2)` operations and the elements left over are a contiguous window of the original array: either one element (odd `n`) or two adjacent elements (even `n`). The score is just the total sum minus the sum of the leftovers. Maximizing the score is therefore minimizing the leftover sum.

Every possible leftover is reachable. For a window starting at `i`, delete `i` elements on the left and `n - i - (window size)` on the right. Since those two counts have the same parity, use one "first and last" operation if they are both odd and pairs on each side otherwise - which is always possible unless one side is empty, and then the count is even anyway.

## Approach

The reference solution:

- Computes `s = sum(nums)`.
- If `n` is odd, returns `s - min(nums)` - keep the smallest element.
- Otherwise returns `s - min(nums[i] + nums[i+1])` over all adjacent pairs - keep the cheapest adjacent pair.

```text
s = sum(nums)
if len(nums) is odd:
    return s - min(nums)
best = infinity
for i in 0 .. len(nums) - 2:
    best = min(best, nums[i] + nums[i + 1])
return s - best
```

Every operation sequence leaves a contiguous window of size `n mod 2` (1 or 2), so the leftover sum is at least `min(nums)` in the odd case and at least the minimum adjacent-pair sum in the even case - these are the best possible leftovers. The parity argument above shows each candidate can actually be realized by deleting around it, so the lower bound is attained. Subtracting it from the total sum gives the maximum score. For `n <= 2` there are no operations; the formulas return `s - s = 0`, which is correct.

## Complexity

- **Time:** `O(n)` - one sum and one minimum scan.
- **Space:** `O(1)`.

## Edge cases

- `n = 1` and `n = 2`: no operations, score 0.
- All values negative: odd length keeps the most negative element (minimizing the leftover), even length keeps the least negative adjacent pair.
- `[2, 4, 1]`: `7 - 1 = 6`.
- `[5, -1, 4, 2]`: `10 - min(4, 3, 6) = 7`.
- Large positive and negative neighbors: pairing is decided by the pair sum, not by individual values.
- The score can be negative for odd `n` with all-negative input.
