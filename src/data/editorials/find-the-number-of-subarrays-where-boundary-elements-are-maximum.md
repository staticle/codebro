A subarray counts when its first and last elements are both equal to its maximum. With `n` up to `10^5`, enumerating subarrays is `O(n^2)` - about `5 * 10^9` pairs - so the naive trap is checking every pair. Instead, count valid subarrays by their right endpoint with a monotonic stack.

## The key observation

Fix the right endpoint `i`. A valid subarray ending at `i` must have `nums[i]` as its maximum (the last element is a boundary element, so it equals the maximum), and its left endpoint `l` must satisfy `nums[l] == nums[i]` with every element between `l` and `i` at most `nums[i]`. So the answer for endpoint `i` is the number of occurrences of `nums[i]` after the nearest element strictly greater than it. A stack of `(value, count)` pairs kept strictly decreasing tracks exactly those occurrences: when a larger `x` arrives, every smaller stacked value is dead forever, because `x` now sits between it and any future right endpoint.

## Approach

- Keep a stack of `[value, count]` pairs, strictly decreasing by value.
- For each `x`, pop while the top value is smaller than `x`.
- If the stack is empty or its top value is larger than `x`, push `[x, 1]`; otherwise increment the top pair's count.
- Add the top pair's count to the answer.

```text
stack = []
ans = 0
for x in nums:
    while stack and stack.top.value < x:
        stack.pop()
    if stack is empty or stack.top.value > x:
        stack.push([x, 1])
    else:
        stack.top.count += 1
    ans += stack.top.count
return ans
```

After each step the stack holds the suffix maxima of the processed prefix, strictly decreasing. For a pair `(v, c)`, `c` is the number of occurrences of `v` since the last element greater than `v`. When `i` is processed, the top is exactly `nums[i]` after the pops, and each of its `c` occurrences `l` gives a valid subarray `[l..i]`: nothing greater than `nums[i]` lies between them, so the maximum is `nums[i]`, and both boundaries equal it. Conversely, a valid subarray ending at `i` has both boundaries equal to its maximum, so its left boundary is one of those occurrences and is counted. Each subarray has exactly one right endpoint, so summing over `i` counts each exactly once.

## Complexity

- **Time:** `O(n)` - every element is pushed and popped at most once.
- **Space:** `O(n)` for the stack in the worst case.

## Edge cases

- Single element: one subarray, answer `1`.
- All equal, e.g. `[3,3,3]`: `1 + 2 + 3 = 6 = n(n+1)/2`.
- Strictly increasing or decreasing: every element contributes one, answer `n`.
- The answer can reach `n(n+1)/2` (about `5 * 10^9` for `n = 10^5`), which overflows a 32-bit int; the Java reference returns `long`.
- Values up to `10^9` are only compared, never added, so there is no overflow on values.
