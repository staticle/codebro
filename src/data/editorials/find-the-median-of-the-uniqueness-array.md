`nums` has up to $10^5$ elements, so the uniqueness array has $\frac{n(n+1)}{2} \approx 5 \cdot 10^9$ entries - far too many to build, let alone sort. The median has to be found without materializing the array, which means counting subarrays by number of distinct values.

## The key observation

Let `m = n(n+1)/2` and `target = (m+1)/2`. The median is the `target`-th smallest entry, i.e. the smallest value `d` with at least `target` subarrays having at most `d` distinct values. The count `c(d)` is non-decreasing in `d`, so `d` can be binary searched in `[0, n]`, provided `c(d)` can be computed quickly.

For a fixed `d`, count subarrays with at most `d` distinct values in `O(n)` with a sliding window: for each right endpoint `r`, keep the smallest `l` such that `[l, r]` has at most `d` distinct values. Then exactly `r - l + 1` subarrays ending at `r` qualify, and summing over `r` counts each subarray once.

## Approach

Binary search with an early-exit check. The window keeps a frequency map; adding `nums[r]` may push the distinct count above `d`, so advance `l` until it drops back. Accumulate `r - l + 1` and return true as soon as the total reaches `target`. Use 64-bit integers: `m` and the running count overflow 32 bits.

```text
m = n * (n + 1) / 2
target = (m + 1) / 2

check(d):
    cnt = empty map; l = 0; total = 0
    for r in 0..n-1:
        cnt[nums[r]] += 1
        while size(cnt) > d:
            cnt[nums[l]] -= 1
            if cnt[nums[l]] == 0: erase nums[l]
            l += 1
        total += r - l + 1
        if total >= target: return true
    return false

lo = 0; hi = n
while lo < hi:
    mid = (lo + hi) / 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo
```

The window invariant is that after shrinking, `[l, r]` has at most `d` distinct values and `l` is minimal: if `l > 0`, the window before the last increment had `d + 1` distinct values, so any start below `l` is invalid. Every subarray ending at `r` with start at least `l` is a sub-window and qualifies; every start below `l` contains `d + 1` distinct values. Hence `r - l + 1` is exact, `c(d)` is exact, and the earliest `d` with `c(d) >= target` is the `target`-th smallest value - the median. `check(0)` is false for a non-empty array and `check(n)` is true, so the search range is valid. The `(m+1)/2` target implements the "smaller of the two middle values" rule.

## Complexity

- **Time:** $O(n \log n)$ - $O(\log n)$ checks, each `O(n)` with constant expected map operations.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- `n = 1`: one subarray with one distinct value, the answer is `1`.
- All elements equal: every subarray has one distinct value, the answer is `1`.
- All distinct: the count grows more slowly, but the same binary search finds the median.
- The search range includes both extremes: `check(0)` fails for any non-empty array and `check(n)` always succeeds.
- Values up to $10^5$ allow an array instead of a hash map for the frequencies.
