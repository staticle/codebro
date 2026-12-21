An ant starts on the boundary, and each element moves it by that many units - right when positive, left when negative. We count how many times it ends up exactly on the boundary, but only after a full move, never while crossing it mid-step. Length is at most 100 and each step at most 10 in magnitude, so direct simulation is plenty; the trap is the checking point. In `[3, -5, 2]` the ant crosses the boundary during the `-5` move yet ends at -2, and it returns only after the final `2` - a mid-move check would count the wrong moments. In `[3, 2, -3, -4]` it passes through positions 3, 5, 2, -2: it crosses zero on the last step but never lands on it, so the answer is 0.

## The key observation

The ant's position after `i` moves is just the prefix sum `nums[0] + ... + nums[i]`. So the question becomes: how many non-empty prefixes sum to zero? That is one running total and one comparison per element - no simulation state beyond the total.

## Approach

Keep `pos = 0` and `ans = 0`. For each step, add it to `pos`; if `pos == 0`, increment `ans`.

```text
pos = 0
ans = 0
for x in nums:
    pos += x
    if pos == 0:
        ans += 1
return ans
```

Invariant: after processing `i` elements, `pos` equals the ant's position, i.e. the sum of the first `i+1` values. A return to the boundary happens exactly when that sum is zero, and the check runs after the whole move, matching the rule that crossing does not count. Elements are non-zero, so a single step can never return the ant - every counted return needs at least two steps - and that fact also means the empty prefix (sum 0 before any move) is never counted, as required since the ant starts at the boundary but the answer counts only returns.

## Complexity

- **Time:** `O(n)` - one addition and one comparison per element.
- **Space:** `O(1)` - just the running position and the count.

## Edge cases

- `[2, 3, -5]`: returns once, at the end.
- `[3, 2, -3, -4]`: never lands on the boundary, so 0.
- `[1, -1, 1, -1]`: returns twice.
- A single element: never zero (values are non-zero), so 0.
- Long excursions followed by exact compensation: order matters, but the prefix sum captures it exactly.
- The ant may be far from the boundary for many steps; no early exit is valid.
