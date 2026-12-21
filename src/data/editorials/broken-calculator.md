A calculator starts at `startValue` and can only double the display or subtract one; find the minimum number of operations to show `target`. Both values are up to $10^9$. The bound is the trap for forward search - a BFS over displayed values can explode - and even the forward greedy "double while below target" is wrong: from 5 to 8, subtracting first and then doubling takes 2 operations, while doubling first forces 10 down to 8 in 3. The key is to run the process backwards from the target.

## The key observation

In reverse, doubling becomes halving and subtracting becomes adding one. A doubled number is always even, so an odd target could only have been produced by decrementing from `target + 1`. That fixes the reverse move whenever the target is odd: add one. When it is even, halving is never worse than adding one.

## Approach

- Count operations while `startValue < target`.
- If `target` is odd, increment it; otherwise halve it.
- Once `target <= startValue`, the remaining distance is covered by decrements, so add `startValue - target`.

```text
ans = 0
while startValue < target:
    if target is odd: target += 1
    else: target /= 2
    ans += 1
return ans + (startValue - target)
```

A reverse sequence from `target` down to `startValue` corresponds one-to-one with a forward plan, so minimizing reverse steps solves the problem. For odd `t` the last forward step cannot be a double, so the reverse `+1` is forced. For even `t`, compare halving with the alternative: a reverse sequence starting with `+1` reaches `t + 1`, which is odd and must be incremented again to `t + 2`, and from there halving reaches `t/2 + 1` - three steps for that value, whereas halving first and then adding one reaches the same `t/2 + 1` in two. Repeating this exchange shows halving first never costs more, so the greedy is optimal. When `t <= startValue` only decrements remain, contributing exactly `startValue - t`.

## Complexity

- **Time:** `O(log target)` - the target at least halves every two iterations.
- **Space:** `O(1)`.

## Edge cases

- `startValue >= target`: the loop never runs and the answer is `startValue - target`, e.g. 10 to 3 is 7 operations.
- `startValue == target`: zero operations.
- `target = 1`: the loop keeps halving or incrementing until it drops to or below `startValue`.
- Odd target just above `startValue`: incrementing may overshoot above it, and the final decrement count absorbs the overshoot.
- Large values: no overflow, because `target` grows by at most one before being halved.
