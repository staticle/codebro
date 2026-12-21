Given an array of maximum jump lengths, decide whether the last index is reachable from index 0. The constraint that matters is $n \le 10^4$: exploring every reachable position and every jump from it is $O(n^2)$ and would pass, but the array admits a much simpler characterization. The naive trap is committing to a jump choice - simulating "always jump as far as I can" is not obviously correct, and trying all choices is exponential.

## The key observation

Only the farthest reachable index matters. If some position `i` is reachable, then every index up to `i + nums[i]` is reachable from it, so the set of reachable indices is always a prefix. You never need to know *which* path reaches a position, only how far the frontier extends.

## Approach

Scan once, keeping `mx`, the farthest index reachable so far:

- At index `i`, if `mx < i`, there is a gap: nothing before `i` can reach it, and jumps only go forward, so `i` (and everything after) is unreachable - return `false`.
- Otherwise `i` is reachable, so update `mx = max(mx, i + nums[i])`.

If the loop finishes, the last index was reached - return `true`.

```text
mx = 0
for i, x in nums:
    if mx < i:
        return false
    mx = max(mx, i + x)
return true
```

The invariant is that after processing index `i`, `mx` is the maximum index reachable from 0 using any subset of indices `0..i` as landing points. Initially only index 0 is reachable, and processing it sets `mx = nums[0]`. If `mx >= i`, index `i` is reachable, so `i + nums[i]` is reachable and the update is valid; if `mx < i`, every index `0..i-1` was processed and reaches at most `mx`, and a path to `i` must arrive from one of them, so `i` is unreachable. Jumps only move forward, so nothing later can fix that. Hence `false` is returned exactly when the last index cannot be reached, and finishing the loop means it can.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per index.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: already at the last index, `true`, even for `[0]`.
- `[0, 1]`: at the second index `mx = 0 < i = 1`, so `false`.
- A zero in the middle: fine if the frontier extends past it.
- Huge jump lengths: `mx` simply exceeds the array bounds; no clamping is needed.
- All ones: reachable, the frontier grows by exactly one each step.
