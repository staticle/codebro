A linked list of up to 10^4 nodes; for each node return the value of the first strictly larger node to its right, or 0 if none exists. The naive trap is the double loop - for every node walk forward until something larger appears - which is `O(n^2)`, around 10^8 pointer-chasing steps at the limit. A second trap is trying to scan backwards, which a singly linked list does not allow.

## Approach

Flatten first: traverse the list once and copy the values into an array `nums`. Then scan the array from right to left with a monotonic stack.

- For `i` from `n-1` down to 0, pop the stack while its top is `<= nums[i]`.
- If the stack is non-empty, its top is the next greater value: set `ans[i]` to it.
- Push `nums[i]`.

The stack holds only values from the already-processed suffix that are still candidates, ordered by proximity: the top is the nearest.

```text
nums = all node values, in list order
stack = []
ans = [0] * len(nums)

for i from len(nums) - 1 down to 0:
    while stack is not empty and stack.top() <= nums[i]:
        stack.pop()
    if stack is not empty:
        ans[i] = stack.top()
    stack.push(nums[i])

return ans
```

Invariant: after processing index `i`, the stack from top to bottom is a subsequence of the suffix `i..n-1` in increasing index order, with values strictly increasing from top to bottom, and the top is the nearest element to the right of `i` that is greater than `nums[i]`. When `nums[i]` pops a value `v <= nums[i]`, `v` can never be the next greater for any index left of `i`: `nums[i]` is at least as large and strictly closer. Discarding it loses nothing. Every value discarded earlier was discarded for the same reason, so the nearest greater element, if any, is still in the stack - and after the pops the top is exactly it. If the stack is empty, no greater element remains, and 0 is correct.

## Complexity

- **Time:** `O(n)` - each value is pushed once and popped at most once.
- **Space:** `O(n)` for the value array, the answer and the stack.

## Edge cases

- One node: returns `[0]`.
- Strictly increasing `[2, 7]`: returns `[7, 0]`.
- Strictly decreasing `[5, 4, 3]`: all zeros.
- Duplicates: the comparison is strict, so `<=` pops equal values; `[2, 2]` returns `[0, 0]`.
- Values up to 10^9 fit in a 32-bit signed integer.
