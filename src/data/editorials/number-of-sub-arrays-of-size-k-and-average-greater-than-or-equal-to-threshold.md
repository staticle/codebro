Count the contiguous windows of length `k` whose average is at least `threshold`. There can be $10^5$ elements, so re-summing every window is $O(nk)$ and can be too slow; the array is asking for a sliding sum. The naive traps are comparing floating-point averages (rounding can flip a boundary case) and forgetting that the average is the sum divided by `k` at all.

## Approach

An average of a length-`k` window is at least `threshold` exactly when its sum is at least `k * threshold`, so multiply the threshold once and work with integers. Compute the sum of the first window, test it, then slide: add the entering element and subtract the leaving one. Every window of size `k` is examined exactly once.

```text
need = k * threshold
window = sum(arr[0..k-1])
count = (window >= need) ? 1 : 0
for i from k to n-1:
    window += arr[i] - arr[i-k]
    if window >= need: count += 1
return count
```

Invariant: before testing at position `i`, `window` equals the sum of `arr[i-k+1..i]`. The initial value is the first window; each slide removes exactly the element that leaves and adds exactly the element that enters, so the invariant is preserved. The comparison `window >= k * threshold` is equivalent to `window / k >= threshold`, so each test matches the definition, and all `n-k+1` windows are tested once. The count is therefore exact.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per element.
- **Space:** $O(1)$ besides the input.

## Edge cases

- `k = 1`: every element is its own window.
- `k = n`: exactly one window.
- `threshold = 0`: every window qualifies, since all elements are positive.
- All elements equal: either every window qualifies or none does.
- Large values: the maximum window sum and `k * threshold` are both at most $10^9$, which fits signed 32-bit, though 64-bit is safer in narrow languages.
