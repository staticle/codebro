Identical to part I except `n` reaches `10^5`, so the `O(n^2)` pair enumeration is out (10^10 comparisons). The reference reuses the linear scan: keep the minimum and maximum value among indices far enough to the left of the current index. The trap is thinking a sliding window needs a heap or a deque - it does not, because the window only ever grows to the left as `i` advances.

## The key observation

For each `i`, the candidate partners with smaller index are exactly `0 .. i - indexDifference`. This window grows by one element per step, so its min and max are maintained with two comparisons. And testing only the extremes is sufficient: if `abs(nums[i] - x) >= valueDifference` holds for some `x` in the window, then either `nums[i] - min >= v` or `max - nums[i] >= v`, since the offending `x` is either below `nums[i] - v` (then the min is too) or above `nums[i] + v` (then the max is).

## Approach

- `mi = mx = 0`.
- For `i` from `indexDifference` to `n - 1`:
  - let `j = i - indexDifference`; update `mi`/`mx` with it;
  - check `nums[i] - nums[mi] >= valueDifference`, return `[mi, i]`;
  - check `nums[mx] - nums[i] >= valueDifference`, return `[mx, i]`.
- Return `[-1, -1]`.

```text
mi = mx = 0
for i in indexDifference .. n-1:
    j = i - indexDifference
    if nums[j] < nums[mi]: mi = j
    if nums[j] > nums[mx]: mx = j
    if nums[i] - nums[mi] >= valueDifference: return [mi, i]
    if nums[mx] - nums[i] >= valueDifference: return [mx, i]
return [-1, -1]
```

The window at iteration `i` is exactly `0 .. i - indexDifference`, all indices whose distance to `i` is at least `indexDifference` and which are not to the right of `i` (checking only the left direction loses nothing: if a valid pair exists with `j > i`, it is found when the loop reaches `j` with `i` in its window). By the extremum argument the checks succeed exactly when a valid partner exists in the window, and any returned index lies in the window with the required value difference, so the pair is valid. Initialization is safe: when `i = indexDifference`, `mi = mx = 0` and index 0 is exactly the first window element.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` beyond the output.

## Edge cases

- `indexDifference = 0`: the window includes `i` itself after the update, so `[i, i]` is returned when `valueDifference = 0`.
- `indexDifference >= n`: no iteration, `[-1, -1]`.
- Large values (up to `10^9`): differences stay within 32-bit signed range, but the sentinels and sums elsewhere should be chosen carefully.
- Duplicate values: only the absolute gap matters.
- No satisfying pair: `[-1, -1]`.
- Any valid pair is accepted; this returns one anchored at the earliest `i`.
