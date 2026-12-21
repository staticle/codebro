Count subarrays that contain exactly `k` distinct integers, with each distinct integer appearing at least `m` times. The array runs to `10^5` elements, so an `O(n^2)` enumeration of all subarrays is out. The trap is trying to enforce the "at least `m`" condition directly with a sliding window: the constraint is not monotone in the window bounds - shrinking can break it and growing can restore it - so a plain two-pointer scan cannot be written.

## The key observation

Both conditions are monotone under inclusion when phrased as "at least" style predicates, which makes the classic difference trick work: count subarrays with *at least* `k` distinct values and at least `k` values hitting the `m` threshold, minus the same count with *at least* `k + 1` distinct values. The difference leaves exactly `k` distinct.

## Approach

Define `f(lim)` as the number of subarrays whose distinct count is at least `lim` and which contain at least `k` distinct values with count at least `m`. Maintain a window `[l, r]`: extend right by adding `nums[r]`, incrementing `t` - the number of values whose count has just reached `m` - when a count hits `m`. Then shrink from the left while the window still satisfies `distinct >= lim` and `t >= k`, decrementing `t` when a count falls to `m - 1` and deleting values that hit zero. After shrinking, the number of bad left endpoints is exactly `l`, so add `l` to the answer. The final answer is `f(k) - f(k + 1)`.

```text
countSubarrays(nums, k, m):
    f(lim):
        cnt = frequency map; t = 0; l = 0; ans = 0
        for x in nums:
            cnt[x] += 1
            if cnt[x] == m: t += 1
            while distinct(cnt) >= lim and t >= k:
                y = nums[l]; l += 1
                cnt[y] -= 1
                if cnt[y] == m - 1: t -= 1
                if cnt[y] == 0: remove y
            ans += l
        return ans
    return f(k) - f(k + 1)
```

The invariant is that `t` always equals the number of values in the window with count at least `m`, because counts only move by one per update and `t` tracks exactly the `m` and `m - 1` boundaries. Both window statistics are monotone under inclusion - enlarging a window never decreases distinct count or `t` - so bad left endpoints form a prefix `[0, l)`, and `ans += l` counts them. Since `f(lim)` counts subarrays with distinct count at least `lim` and `t >= k`, subtracting `f(k + 1)` from `f(k)` cancels everything with more than `k` distinct values, leaving subarrays with exactly `k` distinct values each appearing at least `m` times. Note `t >= k` with distinct count at least `k` and `m >= 1` automatically means all `k`-or-more values clear the threshold; the subtraction isolates the `k`-distinct case where `t = k` means every distinct value qualifies.

## Complexity

- **Time:** `O(n)` amortized per call to `f`, two calls total - each pointer moves at most `n` steps.
- **Space:** `O(n)` for the map, bounded by the number of distinct values in any window.

## Edge cases

- `m = 1`: the threshold is automatic; the count reduces to subarrays with exactly `k` distinct values.
- `nums = [1, 2, 1, 2, 2], k = 2, m = 2`: answer 2.
- Window shorter than `k * m` can never qualify; the `while` loop simply never engages.
- `k` larger than the number of distinct values: both `f(k)` and `f(k + 1)` are 0.
- The map must delete zero-count keys, or `len(cnt)` overstates the distinct count.