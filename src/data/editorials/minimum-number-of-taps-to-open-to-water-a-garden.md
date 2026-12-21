Each tap `i` covers the interval $[\max(0, i - r_i), i + r_i]$; the task is to cover $[0, n]$ with as few intervals as possible. The naive trap is a set-cover mindset - exponential search, or a DP over all subsets of positions - when the intervals lie on a line and a greedy sweep is optimal. The reference is the Jump Game II greedy: at every position, know the farthest right end reachable from any tap starting at or before it, and extend the current coverage only when necessary.

## Approach

1. Build `last[l] = max(last[l], r)` over all taps: tap `i` with range `x` contributes `l = max(0, i - x)`, `r = i + x`. Taps sharing a left end are dominated except for the farthest.
2. Sweep `i` from 0 to `n-1` with `mx`, the farthest end reachable so far, and `pre`, the end of the coverage already paid for.
3. `mx = max(mx, last[i])`.
4. If `mx <= i`, the garden cannot be covered past `i` - return `-1`.
5. If `pre == i`, the current coverage is exhausted exactly at `i`: open one more tap, `ans += 1`, and set `pre = mx`.

```text
last = [0] * (n + 1)
for i = 0 .. n:
    l = max(0, i - ranges[i])
    r = i + ranges[i]
    last[l] = max(last[l], r)
ans = mx = pre = 0
for i = 0 .. n-1:
    mx = max(mx, last[i])
    if mx <= i:
        return -1
    if pre == i:
        ans += 1
        pre = mx
return ans
```

At the start of iteration `i`, every tap with left end ≤ `i` has been seen, so `mx` is the farthest right end any of them reaches, while `pre` is the end of the currently selected set. If `mx <= i`, no available tap covers beyond `i`, so the point just after `i` is unreachable - impossible. When `pre == i`, the selected taps stop covering exactly at `i`, so any solution must select another tap whose left end is ≤ `i`; choosing one that reaches `mx` is at least as good as any other choice, by exchange. Hence each increment of `ans` is forced and the count is minimal. Since all endpoints are integers, covering every integer point covers the whole segment.

## Complexity

- **Time:** `O(n)` - one pass over the `n+1` taps and one over the `n` positions.
- **Space:** `O(n)` for `last`.

## Edge cases

- A tap covering the whole garden: answer `1`.
- All ranges zero: `-1`.
- A gap in the middle: `-1`.
- `n = 1`: one unit to cover.
- Taps extending beyond `n` are harmless; the sweep stops at `n-1`.
- Several taps with the same left end: only the farthest matters.
