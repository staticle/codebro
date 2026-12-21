Given a non-negative integer array and a `k`, decide whether some contiguous subarray of length at least two has a sum divisible by `k`. The array can have 100,000 elements, so checking every subarray is quadratic and too slow; sliding windows are also a dead end because divisibility by `k` is not monotone in the window sum. The reference uses prefix sums modulo `k`, which turns divisibility into equality.

## Approach

Let the prefix sum after `i` elements be `P(i) = nums[0] + ... + nums[i-1]`. A subarray from `j` to `i-1` has sum `P(i) - P(j)`, which is a multiple of `k` exactly when `P(i) % k == P(j) % k`. The length condition is `i - j >= 2`.

So scan once, keeping a hash map from remainder to the earliest index where it appeared:

- Initialize the map with `{0: -1}`, representing the empty prefix.
- Maintain `s`, the running prefix sum modulo `k`.
- At index `i`, update `s = (s + nums[i]) % k`.
- If `s` is new, store `i`.
- If `s` was seen at `j`, then `nums[j+1..i]` has a sum divisible by `k`; if `i - j > 1`, return `true`.
- Otherwise keep scanning, and return `false` at the end.

Storing only the first occurrence is deliberate: for a fixed right end, the earliest left end gives the longest subarray, so if any pair of equal remainders spans at least two elements, the earliest one does.

```text
d = {0: -1}
s = 0
for i, x in enumerate(nums):
    s = (s + x) % k
    if s not in d:
        d[s] = i
    elif i - d[s] > 1:
        return true
return false
```

Correctness: equal remainders at indices `j < i` mean the sum of `nums[j+1..i]` is congruent to 0 modulo `k`, and its length is `i - j`; the check `i - j > 1` filters out single elements. Conversely, every good subarray has equal remainders at its two ends, and since the map holds the earliest index for each remainder, the subarray found is at least as long - so the scan never misses a good one. `k >= 1` guarantees the modulo is well defined.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` hash-map operations each.
- **Space:** `O(min(n, k))` for the distinct remainders.

## Edge cases

- Two adjacent zeros, e.g. `[0,0]` with any `k`: the sum `0` is a multiple of `k` - `true`.
- `k = 1`: every subarray of length two qualifies; a single element does not.
- Single-element array: `false` - length two is impossible.
- A single element divisible by `k`, like `[12]` with `k = 6`: `false` - length one is not enough.
- `[23,2,4,6,7]`, `k = 6`: `[2,4]` - `true`.
- `[23,2,6,4,7]`, `k = 13`: no good subarray - `false`.
- Large values: in fixed-width languages the running remainder plus an element can overflow a 32-bit int even though the total sum fits the constraints, so compute it in a wider type.
