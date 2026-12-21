Same operations as the first version, but values now reach `10^9`, so any solution that allocates an array indexed by value is out. With `n` up to `10^5`, you may still only afford `O(n log n)` - the trap is to sort and slide a window and forget that `numOperations` caps how many elements can actually be moved to the target.

## The key observation

For a target `x`, element `y` can reach `x` in one operation iff `|y - x| <= k`, i.e. its interval `[y-k, y+k]` covers `x`. Among the covering elements, `cnt[x]` already equal `x`, and at most `numOperations` others can be changed (each index at most once). So the best frequency at `x` is exactly

`min(covered(x), cnt[x] + numOperations)`.

Only the coordinates where something changes matter, so values are compressed implicitly by keeping events in a sorted map.

## Approach

Build two hash maps over the `O(n)` interesting coordinates: `cnt[y]`, and a difference map `delta` with `+1` at `y-k`, `-1` at `y+k+1`, plus a zero entry at `y` so every element value is examined. Sweep the sorted keys, accumulate `covered`, and take the maximum of `min(covered, cnt[x] + numOperations)`.

```text
cnt = {}, delta = {}
for y in nums:
    cnt[y] += 1
    delta[y] += 0
    delta[y-k] += 1
    delta[y+k+1] -= 1

ans = 0
covered = 0
for x in sorted(delta.keys()):
    covered += delta[x]
    ans = max(ans, min(covered, cnt[x] + numOperations))
return ans
```

After key `x`, `covered` is exactly the number of intervals containing `x`, since an interval opens at `y-k` (at or before `x`) and closes at `y+k+1` (strictly after `x`). Between consecutive keys `covered` is constant and `cnt` is zero, so the candidate `min(covered, numOperations)` there is dominated by the key on its left. The minimum is achievable from both directions: never exceed the covering elements, and never move more than `numOperations` indices or create more than `cnt[x]` free copies.

## Complexity

- **Time:** `O(n log n)` - sorting at most `3n` event keys.
- **Space:** `O(n)` for the maps.

## Edge cases

- `k = 0`: the answer is the maximum multiplicity.
- `numOperations = 0`: existing frequencies only.
- Huge values and huge `k`: no array indexing anywhere, only map keys.
- All elements within `2k`: all `n` can be gathered.
- Single element: the answer is 1.
