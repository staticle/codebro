Subtract the arrays elementwise, then spend at most `k1 + k2` unit changes to minimize the sum of squared differences. With `n` up to `10^5`, each budget up to `10^9` and values up to `10^5`, the naive trap is looping once per operation - up to two billion iterations - or wasting the budget on one array when a unit on either array shrinks the same difference. Sorting by difference and working level by level avoids both.

## The key observation

Changing `nums1[i]` by `+1` or `nums2[i]` by `-1` both move `d[i] = |nums1[i] - nums2[i]|` by one, so the two budgets merge into `k = k1 + k2`: reduce non-negative differences by at most `k` units in total, minimizing the sum of squares. Reducing a difference from `v` to `v - 1` saves `v^2 - (v-1)^2 = 2v - 1`, which is strictly increasing in `v`. So every unit is best spent on the currently largest difference, and an exchange argument makes this exact: if a unit went to a smaller value while a larger one remained, moving it to the larger one saves strictly more.

## Approach

- Compute `v = abs(nums1[i] - nums2[i])` for every index, increment bucket `cnt[v]`, and track the total `s` and maximum `mx`.
- If `s <= k`, every difference can be brought to zero: return 0.
- For `v` from `mx` down to 1: move `take = min(cnt[v], k)` differences from bucket `v` to bucket `v - 1`, subtract `take` from `k`, and stop once `k` is exhausted.
- Recompute the answer as `sum(v * v * cnt[v])`.

```text
k = k1 + k2
cnt = array of size maxDiff + 1, zeros
s = 0, mx = 0
for a, b in zip(nums1, nums2):
    v = abs(a - b)
    cnt[v] += 1
    s += v
    mx = max(mx, v)

if s <= k:
    return 0

for v in mx down to 1:
    if cnt[v] == 0:
        continue
    take = min(cnt[v], k)
    k -= take
    cnt[v] -= take
    cnt[v - 1] += take
    if k == 0:
        break

return sum(v * v * cnt[v] for v in 0..mx)
```

The invariant is that after the sweep has processed values above `v`, no difference exceeds `v`, and the remaining budget has been spent on the largest values first. Moving one element from bucket `v` to `v - 1` is exactly one unit spent reducing a difference of size `v`, and the descending order never reduces a smaller difference while a larger one is still available. Since the marginal saving `2v - 1` is strictly increasing in `v`, any optimal allocation must exhaust level `v` before touching `v - 1`; the sweep therefore produces an optimal multiset, and the final sum of squares is minimal.

## Complexity

- **Time:** `O(n + mx)` - one pass over the arrays and one sweep over values up to `10^5`.
- **Space:** `O(mx)` for the bucket array.

## Edge cases

- `k1 = k2 = 0`: the buckets never move and the original sum is returned.
- Huge budget (`s <= k`): the answer is 0.
- Identical arrays: everything sits in bucket 0.
- One huge difference absorbing all units: it shrinks toward the next bucket's level.
- Partial bucket: only some elements at a level move down.
- Modifications may make values negative: irrelevant, only absolute differences matter.
