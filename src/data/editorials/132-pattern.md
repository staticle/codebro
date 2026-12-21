We need three indices in order with `nums[i] < nums[k] < nums[j]` - the "132" shape. The naive trap is the double loop over `j` and `k` (or over `i` and `j`), which is `O(n^2)` and reaches `4 * 10^10` operations at the `2 * 10^5` limit. What matters is the ordering constraint `i < j < k`: processing from the right lets us maintain a running structure of suffix values and answer each position with a single comparison.

## The key observation

Scanning right to left with a stack that is kept strictly decreasing, a new value `x` that is larger than the stack top pops values smaller than itself. A popped value `v` is smaller than `x` and lies to `x`'s right, so `v` is a valid "2" with `x` as its "3". The largest such `v` seen is the best "2" candidate, because the test for a new "1" is `x < candidate`.

## Approach

- Initialize `vk` to negative infinity - the best "2" value - and an empty stack.
- Walk `x` from the right end to the left.
- If `x < vk`, we have a "1" left of a "2" (`vk`) that itself has a "3" to its left: return `true`.
- While the stack top is smaller than `x`, pop it into `vk`.
- Push `x`, which keeps the stack strictly decreasing from bottom to top.
- If the walk ends, return `false`.

```text
vk = -infinity
stack = []
for x in reverse(nums):
    if x < vk:
        return true
    while stack not empty and stack.top < x:
        vk = stack.pop()
    stack.push(x)
return false
```

The invariant is that `vk` is the largest value in the processed suffix that has a strictly greater value to its left, together with indices `j < k` where `nums[k] = vk < nums[j]`. When `x < vk` at index `i`, that index is left of the whole structure, so `i < j < k` and `nums[i] < nums[k] < nums[j]` - a genuine pattern. Conversely, suppose a pattern exists at `i < j < k`. By the time the scan reaches `i`, either `nums[k]` was popped earlier, so `vk >= nums[k]`, or it still sits in the stack; processing `j` with `nums[j] > nums[k]` would pop it then. Either way `vk >= nums[k] > nums[i]`, so the scan returns `true`. Since every element is pushed and popped at most once, the walk is linear.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the stack once.
- **Space:** `O(n)` for the stack in the worst case (a decreasing array).

## Edge cases

- Fewer than three elements: the loop cannot find a pattern, returns `false`.
- Strictly increasing input: `false`; the stack only grows with smaller values.
- `[3, 1, 4, 2]`: `true` via `(1, 4, 2)`.
- Duplicates: the inequalities are strict and the pops use `<`, so equal values never count as a pattern (`[1, 1, 1]` is `false`).
- Negative values work unchanged, provided the sentinel is below every possible value (`-10^9`), which is why the Java reference uses `-(1 << 30)`.
