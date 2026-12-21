For every subarray with at most `k` elements, add both its maximum and its minimum into one grand total. With `n` up to 80000 there are billions of such subarrays, so enumeration is out. Values may be negative, which rules out the usual `max = 0` initialization and makes a "maximum of an empty subarray" meaningless - only non-empty subarrays count.

## The key observation

Fix the right end `e`. The valid subarrays ending at `e` start at some `st` in `[max(0, e - k + 1), e]` - at most `k` of them. Maintain, as `e` advances, the *sum of maxima over all of them* with a monotonic stack of `(index, value, shares)`, where `shares` is how many of the current starts have this value as their maximum. Values strictly decrease from front to back, and the front owns the oldest starts. Adding `num` creates one new start (the subarray `[e, e]`, maximum `num`), and every existing start whose maximum was `<= num` now has maximum `num` - exactly the popped suffix. Mirroring the comparisons gives the sum of minima, and adding both running sums at each step accumulates the answer.

## Approach

```text
total = 0; sumMax = 0; sumMin = 0
maxStack = []; minStack = []
for e in 0..n-1:
    st = max(0, e - k + 1)
    if st > 0:
        maxStack.front.shares -= 1; sumMax -= maxStack.front.value
        if maxStack.front.index < st: maxStack.popFront()
        minStack.front.shares -= 1; sumMin -= minStack.front.value
        if minStack.front.index < st: minStack.popFront()
    num = nums[e]
    shares = 1; sumMax += num
    while maxStack not empty and maxStack.back.value <= num:
        (_, v, sh) = maxStack.popBack(); shares += sh; sumMax += (num - v) * sh
    maxStack.pushBack((e, num, shares))
    shares = 1; sumMin += num
    while minStack not empty and minStack.back.value >= num:
        (_, v, sh) = minStack.popBack(); shares += sh; sumMin += (num - v) * sh
    minStack.pushBack((e, num, shares))
    total += sumMax + sumMin
return total
```

Invariant after step `e`: the max stack's entries partition the starts `[st, e]` into consecutive groups, each start having its group's value as its maximum, so `sumMax` is the sum of maxima over all starts. Adding `num`: the new start has maximum `num`, and the popped suffix is exactly the groups whose maximum becomes `num`, corrected by `(num - v) * sh` per group; larger groups are untouched. Advancing the left edge removes exactly the oldest start, which lives in the front group. The min stack is symmetric. Summing over all `e` counts each subarray of length at most `k` exactly once.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped at most once per stack.
- **Space:** `O(k)` - the stacks hold at most one entry per start.

## Edge cases

- `k = 1`: each element is both max and min of `[i, i]`, so the answer is `2 * sum(nums)`.
- All values negative: running sums start from real elements; a 0 sentinel would be wrong.
- `k >= n`: the window never shrinks and every subarray counts.
- Equal values: `<=` and `>=` merge equal entries, and `shares` keeps the counts right.
- Alternating large and small values: bulk pops happen, which is where the amortized bound pays off.
