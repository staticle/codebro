Adjacent swaps of a `1` and a `0` cost one move each; the goal is `k` consecutive ones at minimum cost. The naive trap is to try every block of `k` adjacent slots and count the ones that must be dragged in, or to simulate swaps: `O(nk)` or worse at `10^5`. What matters is that swapping a `1` past a `0` never changes the relative order of the ones, so gathering a chosen set of `k` ones means assigning them, in order, to `k` consecutive target slots - and the best target block is centered on their median.

## Approach

Collect the indices of the ones into `arr`. Any solution that gathers ones from indices `l..r` of `arr` with `r - l + 1 > k` skips an inner one while using an outer one: replacing the outer one by the skipped one never increases the cost, so an optimal window is `k` consecutive ones. For each window, with `x = ceil(k/2)` ones at or left of the center and `y = k - x` to its right:

1. Let `j = arr[i]` be the center's position.
2. The left ones move to targets `j-x+1 .. j`; their cost is the target sum minus the actual sum of positions, both available from prefix sums.
3. The right ones move to targets `j+1 .. j+y`; their cost is the actual sum minus the target sum.
4. Minimize the sum of both over all windows.

```text
minMoves(nums, k):
    arr = [i for i, v in enumerate(nums) if v == 1]
    s = prefix sums of arr with s[0] = 0
    ans = infinity
    x = (k + 1) // 2
    y = k - x
    for i in range(x - 1, len(arr) - y):
        j = arr[i]
        left  = (j + j - x + 1) * x / 2 - (s[i+1] - s[i+1-x])
        right = (s[i+1+y] - s[i+1]) - (j + 1 + j + y) * y / 2
        ans = min(ans, left + right)
    return ans
```

The median argument: if `k` ones are assigned to consecutive slots starting at `p`, shifting `p` right by one changes the cost by (ones to the left) - (ones to the right), so the minimum is at the median - which is why the center one stays fixed at `j`. For the left ones the targets are at least as large as their positions (distinct integers packed to the right of the center), so the cost is exactly target sum minus position sum; the right side is symmetric. Prefix sums make each window `O(1)`, and every window is checked, so the minimum is exact.

## Complexity

- **Time:** `O(n)` - collect positions, build prefix sums, scan windows.
- **Space:** `O(n)` for positions and prefix sums.

## Edge cases

- `k = 1`: every window costs 0, so the answer is 0.
- Already `k` consecutive ones: the cost is 0.
- `k` equal to the number of ones: one window, all ones gathered.
- Ones at both ends: the median may be far from both groups, and the formula still sums both sides.
- Costs grow quadratically with `n` (up to `O(n^2)`), so 64-bit arithmetic is the safe choice for the sums.
