We must cut the array into the fewest contiguous pieces whose GCD is greater than 1. Note every element is at least 2. A DP over cut positions would be `O(n^2)` at `n = 2000`; the structure of GCD allows a much simpler greedy: extend the current segment until its GCD collapses to 1, then cut immediately before the element that caused the collapse. The naive trap is cutting too early (when the GCD merely drops, but is still greater than 1), which can only increase the number of segments.

## The key observation

The GCD of a segment is the GCD of a running prefix, and it is monotone non-increasing as the segment grows. Once it reaches 1, no extension can ever restore it to greater than 1, so a boundary must exist at or before the current element. Cutting just before that element is the latest possible cut, leaves the longest possible suffix for the remaining segments, and the new segment starts with GCD `x > 1`, which is always valid.

## Approach

- Start `ans = 1` (at least one segment) and `g = 0` (the identity for GCD).
- For each `x`, update `g = gcd(g, x)`; the first element simply sets `g = x`.
- If `g == 1`, the current segment cannot absorb `x`: increment `ans` and reset `g = x`, starting the next segment at `x`.
- Return `ans`.

```text
ans = 1
g = 0
for x in nums:
    g = gcd(g, x)
    if g == 1:
        ans += 1
        g = x
return ans
```

Greedy correctness follows from an exchange argument on the first cut: the initial segment can extend at most until just before the first element where the running GCD becomes 1, so every valid partition's first segment ends no later than greedy's. Replacing that first segment with greedy's longer one keeps the rest partitionable (the remaining suffix only grows), and repeating the argument shows greedy uses no more segments than any partition. The reset `g = x` keeps every new segment valid because `x >= 2`, and the running GCD never ends at 1 without a reset, so all produced segments have GCD greater than 1.

## Complexity

- **Time:** `O(n log V)` - one GCD per element, each `O(log V)` with `V = max(nums)`.
- **Space:** `O(1)`.

## Edge cases

- Single element: `ans = 1`.
- Whole-array GCD greater than 1: never cuts, `ans = 1`.
- `[2, 3]`: `gcd(2, 3) = 1`, so two segments.
- `[6, 10, 15]`: `gcd(6, 10) = 2`, then `gcd(2, 15) = 1` - two segments `[6, 10]` and `[15]`.
- Many equal values: one segment.
