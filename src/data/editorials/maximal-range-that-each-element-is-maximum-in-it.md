For each index `i` of an array of distinct integers, `ans[i]` is the maximum length of a subarray in which `nums[i]` is the maximum element. With `n` up to `10^5`, expanding left and right from every index is `O(n^2)` - the trap - so we need each answer in amortized constant time. The key structural fact is that a subarray containing `i` can keep `nums[i]` as its maximum exactly as long as it does not swallow a bigger element.

## The key observation

Let `left[i]` be the nearest index to the left of `i` with `nums[left[i]] > nums[i]` (or `-1`) and `right[i]` the nearest such index to the right (or `n`). Any subarray where `nums[i]` is the maximum must lie strictly between those two barriers, and conversely every subarray inside `(left[i], right[i])` that contains `i` has all elements smaller than `nums[i]` - so the whole span qualifies. Therefore `ans[i] = right[i] - left[i] - 1`.

## Approach

Compute both barriers with a monotonic stack holding indices whose values strictly decrease from bottom to top:

- Scan left to right. While the stack is non-empty and the value at its top is `<= nums[i]`, pop. The remaining top, if any, is the nearest greater value on the left; then push `i`.
- Reset the stack and scan right to left the same way to fill `right`.
- Build the answer as `right[i] - left[i] - 1`.

```text
left = [-1] * n
right = [n] * n
stk = []
for i in 0..n-1:
    while stk not empty and nums[stk.top] <= nums[i]:
        stk.pop()
    if stk not empty:
        left[i] = stk.top
    stk.push(i)

stk = []
for i in n-1..0:
    while stk not empty and nums[stk.top] <= nums[i]:
        stk.pop()
    if stk not empty:
        right[i] = stk.top
    stk.push(i)

return [right[i] - left[i] - 1 for i in 0..n-1]
```

When `i` is processed, the stack contains a decreasing subsequence of indices ending just before `i`, and every index between the stack top and `i` was popped by some element at least as large, which itself lies between them. So a popped index can never be the nearest greater one. The nearest greater index `p` to the left of `i` is guaranteed to still be on the stack: if it had been popped, something to its right and left of `i` would be at least as large, contradicting that `p` is nearest. And nothing on the stack above `p` can exceed `nums[i]`, or it would be nearer and greater. After popping all values `<= nums[i]`, the top is exactly `p`. The same argument runs right to left. Since the elements are distinct, `<=` versus `<` never changes the result.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped at most once per pass.
- **Space:** `O(n)` for the stack plus the two barrier arrays.

## Edge cases

- One element: `left = -1`, `right = 1`, answer `1`.
- Increasing array `[1,2,3,4,5]`: `ans[i] = i + 1`.
- Decreasing array: `ans[i] = n - i`.
- The global maximum: both barriers are the borders and its answer is `n`.
- The global minimum: both barriers are its immediate neighbors and its answer is `1`.
- Distinctness is what makes a single span per index unambiguous; with duplicates the definition of "maximum" would need tie-breaking.
