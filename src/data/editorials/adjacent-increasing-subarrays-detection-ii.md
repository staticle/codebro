Given `nums` (up to 2 * 10^5 elements), return the maximum `k` such that two adjacent length-`k` subarrays are both strictly increasing. Checking every `k` against every start is `O(n^2)` - the trap. The same one-pass run scan as the first version answers it directly, because the best `k` is a by-product of the run lengths.

## Approach

Walk `nums` once, maintaining `pre` (length of the previous maximal strictly increasing run) and `cur` (length of the current one). A run ends when `i == n-1` or `nums[i] >= nums[i+1]`. At that moment two adjacent increasing windows of size `k` can be:

- inside this run: `2k <= cur`, so `k <= cur // 2`;
- split across the boundary: `k <= pre` for the first and `k <= cur` for the second, so `k <= min(pre, cur)`.

Take the maximum of both expressions over every run end and return it.

```text
ans = pre = cur = 0
for i in 0..n-1:
    cur += 1
    if i == n-1 or nums[i] >= nums[i+1]:
        ans = max(ans, cur // 2, min(pre, cur))
        pre = cur
        cur = 0
return ans
```

The invariant is that at each run end, `cur` is the exact length of the run ending there and `pre` the exact length of its predecessor, and every adjacent pair of increasing windows is either contained in a single run or crosses exactly one run boundary - an increasing window cannot span a drop. Hence the maximum over all run ends of `max(cur // 2, min(pre, cur))` is exactly the largest feasible `k`, and no candidate is missed.

## Complexity

- **Time:** `O(n)` - a single pass over the array.
- **Space:** `O(1)`.

## Edge cases

- All elements equal: every run has length 1, so the answer is 1 - two single-element windows are trivially increasing.
- Strictly increasing array of length `n`: one run, answer `n // 2`.
- Strictly decreasing array: answer 1.
- Runs of lengths 3 and 5: `min(3, 5) = 3` beats `5 // 2 = 2`.
- `n = 2`: answer 1.
