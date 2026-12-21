A subarray is valid when it holds exactly one peak of `nums` and that peak sits within `k` indices of both ends. With $n$ up to $10^5$, testing all $O(n^2)$ subarrays for peak counts is too slow, and a naive "scan until the next peak" per start index still repeats work. The reference solution decouples the problem: find the peaks once, then count subarrays per peak with pure interval arithmetic.

## The key observation

A subarray contains exactly one peak precisely when it contains one peak index $p$ and no other. Since peaks are defined on the whole array, the only sub-peak risk is another peak index, and peaks live at fixed positions. So for each peak $p$, the valid left endpoints form an interval bounded by the distance limit $p - k$ and the previous peak, and the valid right endpoints are bounded by $p + k$ and the next peak. The count is a product of two interval lengths - no scanning needed.

## Approach

- Collect every peak index $p$ with $0 < i < n - 1$ and `nums[i] > nums[i-1]` and `nums[i] > nums[i+1]`.
- For peak number $j$ at index $p$:
  - `leftMin = max(p - k, 0)`, raised to `peaks[j-1] + 1` when a previous peak exists.
  - `rightMax = min(p + k, n - 1)`, lowered to `peaks[j+1] - 1` when a next peak exists.
  - Add `(p - leftMin + 1) * (rightMax - p + 1)` - choices for the left end times choices for the right end.

```text
peaks = [i for i in 1..n-2 if nums[i] > nums[i-1] and nums[i] > nums[i+1]]
ans = 0
for j, p in peaks:
    leftMin = max(p - k, 0)
    if j > 0: leftMin = max(leftMin, peaks[j-1] + 1)
    rightMax = min(p + k, n - 1)
    if j < len(peaks) - 1: rightMax = min(rightMax, peaks[j+1] - 1)
    ans += (p - leftMin + 1) * (rightMax - p + 1)
return ans
```

Each valid subarray is counted exactly once. It contains exactly one peak, so it is attributed to that unique $p$. The left-end constraints - stay within $k$ of $p$, stay right of the previous peak - are exactly `l >= leftMin`, and every $l$ in `[leftMin, p]` yields a subarray whose only peak is $p$; the right side is symmetric. Subarrays with no peak contribute nothing, and subarrays with two peaks are excluded because each side stops before the neighbouring peak. Note that peaks can never be adjacent (two neighbouring peaks would require `nums[p] > nums[p+1]` and `nums[p+1] > nums[p]`), but the clamps are written generically anyway.

## Complexity

- **Time:** `O(n)` - one scan for peaks plus one arithmetic step per peak.
- **Space:** `O(n)` for the peak list; `O(1)` beyond it.

## Edge cases

- Monotone arrays like `[7,8,9]`: no peaks, answer 0.
- `k` large enough that no clamping occurs: every peak contributes its full window.
- `k = 1`: minimal windows, e.g. `[1,3,2]` gives 4.
- Two peaks close together: the `peaks[j-1] + 1` / `peaks[j+1] - 1` clamps may shrink a window to zero length, contributing nothing.
- Peaks near the array ends: index 0 and index $n-1$ can never be peaks, so the `max(..., 0)` and `min(..., n-1)` bounds still bind.
- The product can reach roughly $n^2/4$, so use 64-bit integers in fixed-width languages.
