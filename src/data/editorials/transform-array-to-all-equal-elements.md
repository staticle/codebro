`nums` holds only `1` and `-1`, and one operation flips two adjacent values, at most `k` times (the same index may be used in different operations). Can every element end equal? The trap is searching over operation sequences: operations commute, and applying the same index twice cancels, so an optimal plan uses each index at most once. Position `0` can only be touched by the operation at index `0`, so the final common value is `nums[0]` or `-nums[0]` - just two targets to try.

## Approach

For a fixed target, sweep left to right carrying `sign`, the flip left by the operation at the previous index. At index `i` the current value is `nums[i] * sign`. If it already equals the target, skip index `i`; otherwise apply it, flip `sign` and spend one operation. After the sweep the last element must also equal the target, and the count must not exceed `k`. Try both targets and return whether either succeeds.

```text
check(target, k):
    cnt = 0, sign = 1
    for i = 0 .. n-2:
        x = nums[i] * sign
        if x == target: sign = 1
        else: sign = -1; cnt += 1
    return cnt <= k and nums[n-1] * sign == target
return check(nums[0], k) or check(-nums[0], k)
```

Fix a target. At index `i`, once operations `0..i-1` are decided, only the operation at `i` can still change position `i`, so if the value is wrong, applying it is forced. If the value is right, applying it would make `i` wrong and force another operation at `i+1` to repair it, flipping `i+1` as well - never better than skipping. This exchange argument makes the greedy optimal. The sweep decides every index up to `n-2`, leaving the last position determined; it matches exactly when the plan is valid. Trying both targets covers every reachable final value, since index `0` can only be flipped an even or odd number of times.

## Complexity

- **Time:** `O(n)` - each target is checked with one pass.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: no operation exists or is needed, always `true`.
- Both targets are tried; one may need fewer operations than the other.
- The last element is never a left endpoint, so it is fixed only indirectly - hence the final check.
- Applying an index twice is the identity and never appears in an optimal plan.
- Large `k`: the greedy already uses the minimum number of operations for a target, so a bigger budget only matters when that minimum is the blocker. `[1,-1,1,-1,1]` with `k = 3` succeeds for target `1` in two operations.
- `[-1,-1,-1,1,1,1]` with `k = 5` fails both targets.
