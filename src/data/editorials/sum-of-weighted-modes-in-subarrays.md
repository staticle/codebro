For every length-`k` subarray of `nums`, the mode is its most frequent element - ties broken toward the smallest element - and its weight is `mode * frequency`. We must sum the weights over all `n - k + 1` windows. The traps are recomputing the mode from scratch per window at `O(nk)`, and trying to track one running mode as the window slides, which fails because individual frequencies rise and fall independently of each other.

## Approach

Maintain a frequency map `cnt` and a max-heap of `(-count, value)` pairs used with lazy deletion. Whenever a value's count changes, push a fresh `(-cnt[v], v)` entry instead of removing the old one. The mode query pops entries whose stored count disagrees with the live `cnt`, then the top is `(-c*, v*)` where `c*` is the maximum frequency and `v*` the smallest value among those attaining it - the heap orders by count descending and, within equal counts, by value ascending, which is exactly the tie-break rule. The weight is `c* * v*`.

Sliding the window by one: increment `cnt` for the entering element and decrement it for the leaving one, pushing a fresh heap entry for each. The first `k` elements seed the window; then sum the mode weight over every window position.

```text
cnt = empty map
heap = max-heap of (-cnt[x], x) entries, lazily cleaned

mode_weight():
    while top stored count != cnt[top value]:
        pop top
    return (-top.count) * top.value

for x in nums[0..k-1]:
    cnt[x] += 1
    push (-cnt[x], x)
ans = mode_weight()
for i in k..n-1:
    x, y = nums[i], nums[i - k]
    cnt[x] += 1; push (-cnt[x], x)
    cnt[y] -= 1; push (-cnt[y], y)
    ans += mode_weight()
return ans
```

Correctness: the invariant is that for every value currently in the window, the heap holds a fresh entry `(-cnt[v], v)`, and every stale entry either sits below the true maximum or gets popped when it surfaces. A stale entry can only mislead by floating above the true mode, and the count check pops exactly those. Entries at count `0` can never top the heap while the window is non-empty, since some value has positive count and outranks them. Each element is pushed `O(1)` times over the whole run (once for the seed, twice per slide), and each entry is popped at most once, so the amortized cost per window is logarithmic.

## Complexity

- **Time:** `O(n log n)` - heap operations dominate; each of the `O(n)` entries is pushed and popped a bounded number of times.
- **Space:** `O(n)` for the frequency map and the heap.

## Edge cases

- `k = n`: a single window, one mode query.
- `k = 1`: the mode is the element itself and the weight equals its value, so the sum is `sum(nums)`.
- Frequency ties: the smallest element wins - `[1, 2, 1, 2]` with `k = 2` gives `1 + 1 + 1 = 3`.
- All elements equal: every window weighs `value * k`.
- Values leaving the window drop to count `0`; their stale entries are cleaned lazily on the next query.
