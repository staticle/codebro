Count subarrays whose minimum is exactly `minK` and maximum exactly `maxK`, for $n \le 10^5$. The naive $O(n^2)$ enumeration of all subarrays is too slow. The traps: counting subarrays whose values merely lie in `[minK, maxK]` - that respects the bounds but does not guarantee they are attained - and maintaining monotonic stacks for both min and max, which is far more machinery than the problem needs.

## Approach

One left-to-right pass keeps three latest positions:

- `bad`: the last index holding a value outside `[minK, maxK]`;
- `lo`: the last index holding `minK`;
- `hi`: the last index holding `maxK`.

For a subarray ending at `i`, a start `s` is valid iff:

1. `s > bad` - otherwise the subarray contains an out-of-range element;
2. `s <= lo` - so the subarray contains `minK`;
3. `s <= hi` - so it contains `maxK`.

So valid starts are `bad < s <= min(lo, hi)`, i.e. `max(0, min(lo, hi) - bad)` of them. Add that count at every `i`.

```text
bad = lo = hi = -1
ans = 0
for i, v in nums:
    if v < minK or v > maxK: bad = i
    if v == minK: lo = i
    if v == maxK: hi = i
    ans += max(0, min(lo, hi) - bad)
return ans
```

A subarray has minimum `minK` and maximum `maxK` iff it contains both values and no element outside `[minK, maxK]`: then all its values lie between the two bounds and both bounds occur. For a fixed right end `i`, the three markers are the most recent evidence for each condition. A start avoids all bad elements exactly when it is after the last bad index, and it includes `minK` (respectively `maxK`) exactly when it is at or before that value's last occurrence. The conditions are independent once `s` is chosen, so the number of valid starts is the length of the interval `(bad, min(lo, hi)]`. Every subarray has a unique right end, so summing over `i` counts each exactly once. When `minK == maxK`, `lo` and `hi` coincide and the formula still selects only all-equal subarrays.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per element.
- **Space:** $O(1)$ auxiliary.
- The answer can reach $n(n+1)/2 \approx 5 \times 10^9$, so it needs 64-bit arithmetic in fixed-width languages (the Java reference returns `long`).

## Edge cases

- `[1,1,1,1]` with `minK = maxK = 1`: every subarray qualifies, 10.
- A value outside the range resets the window - starts before it are invalid forever.
- `minK` or `maxK` absent: `ans` stays 0.
- `minK == maxK`: only subarrays of exactly that value count.
- The two bounds appearing in either order.
- Dense duplicates of the bounds only grow the count, which the marker arithmetic handles.
