Given `heights`, choose tower heights `h[i]` with `1 <= h[i] <= heights[i]` so that the result is mountain-shaped - non-decreasing up to a peak and non-increasing afterwards - and maximize the sum of `h`. Here `n` is only 10^3, so an `O(n^2)` scan is acceptable. The naive trap is a single greedy pass that sets every tower as high as possible: a low cap in the middle forces the towers on both sides down, and only knowing where the peak is makes the propagation direction clear.

## The key observation

Fix the peak index `i`. The tallest feasible mountain with that peak is forced: the peak is `heights[i]`, and moving outward each tower is the smaller of its cap and its inner neighbor, `h[j] = min(heights[j], h[j + 1])` going left, symmetrically going right. Lowering a tower never helps any neighbor - it only lowers their upper bound - so this greedy profile is componentwise maximal among all mountains peaking at `i`.

## Approach

Try every index as the peak. For each one, walk left accumulating a running minimum and add it to the sum; reset to the peak value and walk right the same way. Keep the best total.

```text
ans = 0
for i in 0 .. n-1:
    y = t = heights[i]
    for j = i-1 down to 0:
        y = min(y, heights[j])
        t += y
    y = heights[i]
    for j = i+1 .. n-1:
        y = min(y, heights[j])
        t += y
    ans = max(ans, t)
return ans
```

## Correctness

For a fixed peak `i`, the left walk computes `y = min(heights[j..i])` at each `j`, and the right walk computes `min(heights[i..j])`. Both are exactly the maximum feasible heights described above: non-decreasing toward `i`, bounded by every cap between the tower and the peak.

Any beautiful configuration has at least one peak index `i` (a plateau gives several choices). On its left side it must be non-decreasing and capped, so by induction from the peak outward each of its heights is at most `min(heights[j..i])`; symmetrically on the right. Its total is therefore at most the greedy sum for peak `i`, which the loop considers. Conversely each greedy sum is itself a valid beautiful configuration, so the maximum over `i` equals the best possible sum.

## Complexity

- **Time:** `O(n^2)` - for each of `n` peaks, two walks of up to `n` steps.
- **Space:** `O(1)` extra - a running minimum and a running sum.

## Edge cases

- `n = 1`: the single tower is the peak and the answer is `heights[0]`.
- All caps equal: every tower keeps the common value and the answer is `n * heights[0]`.
- Peak at an end: one of the walks is empty, which the loops handle naturally.
- Plateaus: a flat top is allowed and is captured by choosing either plateau index as the peak.
- Caps up to 10^9: the sum needs 64-bit arithmetic in typed languages.
