One operation picks a subarray and sets every occurrence of its minimum non-negative value to 0. Find the minimum number of operations to zero the whole array, with `n` up to `10^5`. The naive traps are simulating operations, or assuming the answer is the number of distinct nonzero values - `[1,2,1,2,1,2]` has two distinct values but needs four operations, because the 2s are separated by 1s and each 2-run must be removed on its own.

## The key observation

Equal values can share one operation exactly when no smaller value lies between them: the subarray spanning them then has that value as its minimum, and zeroing it hits all their occurrences at once. So the answer counts maximal groups - equal values not separated by anything smaller - which is precisely what a monotonic stack counts.

## Approach

Keep a stack of values whose group is still open, strictly increasing from bottom to top. For each `x`:

- Pop every `top > x`, adding one operation per pop: a smaller value to the right finalizes those groups.
- If `x != 0` and the top is not already `x`, push `x`: either a new group starts or `x` extends the open group of the same value.
- Zero is never pushed: it is already done and acts as a wall that closes everything above it.

At the end each remaining stack entry closes one group, so add the stack size.

```text
stk = []
ans = 0
for x in nums:
    while stk and stk[-1] > x:
        ans += 1
        stk.pop()
    if x != 0 and (not stk or stk[-1] != x):
        stk.append(x)
ans += len(stk)
return ans
```

Invariant: after each element the stack holds, in increasing order, the values whose current group extends to the current position - each is the minimum of a still-pending region. When `x` is smaller than the top, that larger group cannot extend further right and is finalized with exactly one operation. When `x` equals the top, its occurrence joins the existing group for free. A finalized group can never merge with a later equal value, because the smaller `x` between them could not be the minimum of any subarray covering both. Each group needs at least one operation: an operation zeroes occurrences of a single value only within a span where that value is the minimum. The greedy attains that bound, so the count is minimal.

## Complexity

- **Time:** `O(n)` - each element is pushed and popped at most once.
- **Space:** `O(n)` for the stack.

## Edge cases

- All zeros: 0 operations, the stack stays empty.
- Strictly increasing `[1,2,3]`: 3 - every value is its own group.
- Strictly decreasing `[3,2,1]`: 3 - each new value finalizes the previous group.
- `[1,2,1]`: 2 - the 1s share one operation, the 2 needs its own.
- `[1,0,1]`: 2 - the zero splits the 1s into two groups.
- Adjacent duplicates `[2,2]`: 1 - the second 2 joins the open group.
