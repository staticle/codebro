Remove elements from either end of `nums`, subtracting each from `x`; return the minimum number of removals that makes `x` exactly 0, or `-1`. All values are positive and the array can hold `10^5` elements. The trap is a state DP over the two pointers `(left, right)` - quadratic - or assuming a two-pointer greedy can decide how to split the removals between the two ends.

## The key observation

The removed elements are a prefix plus a suffix. What remains is a contiguous middle subarray whose sum is `total - x` (if `total < x`, nothing can work). Minimizing removals therefore equals maximizing the length of that middle subarray, which is a classic prefix-sum problem.

## Approach

Let `s = total - x`. Scan left to right with a running prefix sum `t` and a map `first` from prefix value to its earliest index, starting with `first[0] = -1`. At index `i`:

- Record `t` if unseen - the first occurrence is what makes a window ending later the longest.
- If `t - s` was seen at index `j`, then `nums[j+1..i]` sums to `s`; its length is `i - j`, so update the best.

Return `-1` if no window was found, otherwise `n - best`.

```text
s = sum(nums) - x
first = {0: -1}
best = -1, t = 0
for i, v in enumerate(nums):
    t += v
    if t not in first: first[t] = i
    if t - s in first:
        best = max(best, i - first[t - s])
return -1 if best == -1 else len(nums) - best
```

Prefix sums here are strictly increasing because all values are positive, so each value occurs once - but keeping only the first occurrence is the right rule in general and is what makes the window longest. A subarray ending at `i` with sum `s` starts after any `j` whose prefix is `t - s`; the earliest such `j` gives the longest one. Every contiguous middle subarray with sum `s` corresponds to a valid removal set - drop the prefix before it and the suffix after it - of size `n - length`, so maximizing the length minimizes the operations. If `s < 0`, then `t - s > t` is never a prefix seen so far, so no window is found and the answer stays `-1`.

## Complexity

- **Time:** `O(n)` expected - one pass with hash lookups.
- **Space:** `O(n)` for the map.

## Edge cases

- `x > total`: impossible, `-1`.
- `x == total`: remove everything, answer `n` (the best middle window has length 0).
- One element: `1` if it equals `x`, else `-1`.
- `s == 0`: the empty middle is valid (`first[0] = -1`), giving `best = 0` and answer `n`; with positive values no longer zero-sum window exists.
- The whole array can be the middle when `x == 0` (excluded by constraints, but the code handles it).
- Duplicate prefix sums cannot occur with positive values, yet first-occurrence handling stays correct if they did.
