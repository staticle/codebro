This is Beautiful Towers I with `n` raised to 10^5, so the `O(n^2)` "try every peak and walk outward" scan no longer fits. The task is unchanged: pick `h[i] <= maxHeights[i]` forming a mountain and maximize the total. The naive trap is to keep the quadratic idea and hope the tests are weak; the real fix is to compute the left-side and right-side sums for every peak in linear time with a monotonic stack.

## The key observation

For a peak at `i` the best left profile is `h[j] = min(maxHeights[j..i])`, the running minimum from the peak outward. If `L[i]` is the sum of that profile for `j <= i`, then either `maxHeights[i-1] <= maxHeights[i]`, in which case the profile for `i-1` extends unchanged and `L[i] = L[i-1] + maxHeights[i]`, or the nearest index `j` to the left with `maxHeights[j] <= maxHeights[i]` is where the cap drops: everything in `(j, i]` sits at `maxHeights[i]`, so `L[i] = maxHeights[i] * (i - j) + L[j]`. A monotonic stack finds each `j`.

## Approach

- One left-to-right stack pass computes `left[i]`: pop while the top's cap is strictly greater, then the new top (if any) is the nearest cap `<= maxHeights[i]`.
- A right-to-left pass computes `right[i]`, popping while the top's cap is greater or equal, so `right[i]` is the nearest cap strictly smaller on the right.
- Fill `L` left to right and `R` right to left with the recurrences above.
- The answer is `max(L[i] + R[i] - maxHeights[i])`; the peak is counted in both sides, so subtract it once.

```text
for i left to right: left[i] = nearest index < i with maxHeights[left[i]] <= maxHeights[i]
for i right to left: right[i] = nearest index > i with maxHeights[right[i]] <  maxHeights[i]

L[i] = (maxHeights[i-1] <= maxHeights[i]) ? L[i-1] + maxHeights[i]
                                          : maxHeights[i]*(i-left[i]) + L[left[i]]
R[i] = (maxHeights[i+1] <= maxHeights[i]) ? R[i+1] + maxHeights[i]
                                          : maxHeights[i]*(right[i]-i) + R[right[i]]
return max over i of L[i] + R[i] - maxHeights[i]
```

## Correctness

`L[i]` is exactly the sum of `min(maxHeights[j..i])` over `j <= i`: in the first case the minimum up to `i-1` is already at most `maxHeights[i]`, so nothing changes; in the second, every position between `j` and `i` has a cap above `maxHeights[i]`, so all of them, and `i` itself, contribute `maxHeights[i]`, while positions up to `j` contribute as in `L[j]`. `R[i]` is symmetric. These are the maximum feasible left and right profiles for a peak at `i`, so `L[i] + R[i] - maxHeights[i]` is the best mountain with that peak.

Every beautiful configuration has some peak `i`, and on each side it is bounded by the corresponding profile, so its sum is at most this expression. Every expression is itself a valid beautiful configuration, so the maximum over `i` is the answer. The asymmetric pop conditions keep equal caps on the left side only; without that, a flat plateau would be counted in both `L` and `R` and the sum would exceed the real maximum.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped at most once per stack pass.
- **Space:** `O(n)` for the stacks and the four arrays.

## Edge cases

- `n = 1`: both sides are empty and the answer is the only cap.
- All caps equal: the plateau is counted once and the answer is `n * maxHeights[0]`.
- Strictly increasing or decreasing caps: one side collapses to the peak and the recurrences chain directly.
- Caps up to 10^9 with `n` up to 10^5: sums reach 10^14, so 64-bit arithmetic is required.
