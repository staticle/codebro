We need the lexicographically smallest subsequence of `nums` of length exactly `k`: among all ways to delete `n - k` elements, keep the one that is smaller at the first position where two candidates differ. The length constraint is what makes it interesting - without it the answer would be the minimum element, and with it every early choice must leave enough elements behind to finish. The naive traps are sorting and taking the `k` smallest values, which destroys the order a subsequence must preserve, and filling each position with the minimum of the remaining window, which can strand too few elements for the later slots.

## Approach

Scan left to right with a monotonic stack holding the best subsequence prefix found so far. For the value `v` at index `i`, pop the top while it is larger than `v` and there are still enough elements to reach length `k`. Then append `v` only if the stack has fewer than `k` elements.

The budget test is `len(stk) + n - i > k`, exactly as in the reference solution. When it holds, after a pop there are at least `k` candidates left: `len(stk) - 1` already chosen plus the `n - i` elements from `i` onward (including `v`). When it fails, popping would make length `k` impossible, so the top must stay even though `v` is smaller.

```text
stk = []
n = len(nums)
for i, v in enumerate(nums):
    while stk and stk[-1] > v and len(stk) + n - i > k:
        stk.pop()
    if len(stk) < k:
        stk.append(v)
return stk
```

After each index the stack is the lexicographically smallest prefix of its own length that is a subsequence of `nums[0..i]` and can still be extended to length `k`. If the top `t` is greater than `v` and the budget allows a pop, any valid subsequence keeping `t` at that position can be improved by swapping in `v`: the prefix before `t` is identical, `v < t` at the first differing position, and the guard guarantees enough elements remain to complete the length. So the pop never hurts. Elements enter in order, so the stack is always a subsequence, and the guard ensures it ends with exactly `k` elements. Any inversion left in the stack could not be removed only because of the budget, so no lexicographically smaller completion exists.

## Complexity

- **Time:** `O(n)` - each index is pushed once and popped at most once.
- **Space:** `O(k)` for the stack (at most `k` elements).

## Edge cases

- `k == n`: the guard never allows a pop, so `nums` is returned unchanged.
- `k == 1`: the stack ends as the single minimum element.
- Strictly increasing input: no pops, the first `k` elements are kept.
- Strictly decreasing input: keeps the last `k` elements.
- Duplicates: only a strictly greater top is popped, so equal values keep their order.
- `n == 1`: returns the only element.
