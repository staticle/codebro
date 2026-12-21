Find the cheapest way to make at least one window of `k` consecutive elements all equal, where an operation changes any element by 1. With `n` up to `10^5` and values in `[-10^6, 10^6]`, sorting every window or recomputing its cost from scratch is too slow, and a heap-based median that forgets to remove the element leaving the window silently drifts. The right cost for a fixed window is well known - the sum of absolute deviations, minimized at a median - so the real work is maintaining that median and the cost under a sliding window.

## Approach

For each window keep two sorted multisets:

- `left`: the smaller half of the window, with sum `s1`.
- `right`: the larger half, with sum `s2`.

Invariant: every value in `left` is `<=` every value in `right`, and `|right| - |left|` is 0 or 1. The median used is `x = right[0]`, the smallest of the upper half (for even `k` any value between the two middle elements is optimal, so the upper median is fine).

Insertion per new element: add it to `left`, then move the largest of `left` into `right`, then if `right` has more than one extra element move its smallest back into `left`.

For a window of size `k`, the cost is:

```text
cost = sum(x - v for v in left) + sum(v - x for v in right)
     = x * |left| - s1 + s2 - x * |right|
```

When the window slides, remove the outgoing element from whichever multiset contains it, adjusting the matching sum. The answer is the smallest cost over all windows.

```text
left = empty multiset; right = empty multiset; s1 = s2 = 0; ans = INF
for i, num in enumerate(nums):
    add num to left; s1 += num
    y = max(left); remove y from left; s1 -= y
    add y to right; s2 += y
    if |right| - |left| > 1:
        y = min(right); remove y; s2 -= y
        add y to left;  s1 += y
    if i >= k - 1:
        x = min(right)
        ans = min(ans, s2 - x * |right| + x * |left| - s1)
        remove nums[i - k + 1] from its multiset and its sum
```

The cost formula is exact because `left` and `right` partition the window and the median sits between them. The balancing rules preserve the partition invariant, so `x` really is a median, and the L1 cost is minimized there: moving `x` up by one changes the cost by `|left| - |right| <= 0`, and down by one by `|right| - |left| >= 0`. Sliding removes exactly the element that exits, so each window is evaluated on its true contents. Taking the minimum over windows gives the global optimum.

## Complexity

- **Time:** `O(n log k)` with balanced-tree multisets (the Python version uses sorted lists, `O(k)` per insertion worst case).
- **Space:** `O(k)` for the two multisets.

## Edge cases

- `k == n`: a single window is evaluated.
- Already-equal windows: cost 0, as in `[-2,-2]`.
- Even `k`: either middle value is optimal; the code uses the upper median.
- Duplicates: multisets keep counts, and removal deletes a single occurrence.
- Negative values are fine; sums may be negative but the cost is not.
- Costs reach `10^6 * 10^5 = 10^11`, so accumulate in 64 bits.
