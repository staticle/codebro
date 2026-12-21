We have two strictly increasing arrays of distinct values. A valid path starts at the left end of either array, walks right, and may hop to the other array only at a value present in both; the score is the sum of the distinct values visited. The trap is enumerating switch choices - with many common values there are exponentially many paths. What matters is that both arrays are sorted and that a shared value is a mandatory meeting point.

## The key observation

Between two consecutive common values no switching is possible, so a path must take one array's entire segment. The best choice for that segment is simply the larger of the two segment sums. At a common value the path must include the value once, and afterwards it may continue in either array. This is a merge of the two arrays with one running best score per side.

## Approach

Keep two pointers and two running scores: `f` is the best score over the processed prefix for a path ending on the `nums1` side, `g` the same for `nums2`.

- While either array has elements, compare `nums1[i]` and `nums2[j]`.
- If `nums1[i] < nums2[j]`, the value is unique to `nums1`: add it to `f` and advance `i`.
- If it is greater, add it to `g` and advance `j`.
- If they are equal, the value is shared: set `f = g = max(f, g) + value` and advance both.
- When one array is exhausted, pour the rest of the other into its score.
- Return `max(f, g) % (10^9 + 7)`.

```text
i = j = 0, f = g = 0
while i < m or j < n:
    if i == m:               g += nums2[j]; j += 1
    elif j == n:             f += nums1[i]; i += 1
    elif nums1[i] < nums2[j]: f += nums1[i]; i += 1
    elif nums1[i] > nums2[j]: g += nums2[j]; j += 1
    else:
        f = g = max(f, g) + nums1[i]
        i += 1; j += 1
return max(f, g) mod 1e9+7
```

`f` and `g` are the best scores of valid paths restricted to the processed elements, ending in `nums1` or `nums2` respectively. Values unique to one array can only be collected by a path currently on that array, which is why they update only one score. At a shared value every path must pass through it, and it may arrive from either side, so both scores collapse to `max(f, g) + value`. Induction over the merged order gives the optimum, and the final answer takes the better side. The modulo is applied once at the end; the true total is at most about $10^{12}$, so 64-bit arithmetic is exact.

## Complexity

- **Time:** `O(m + n)` - each pointer advances once through its array.
- **Space:** `O(1)` - a handful of scalars.

## Edge cases

- No common values: the answer is `max(sum(nums1), sum(nums2))`.
- A common value at the very start: both scores become that value.
- The answer exceeds `10^9 + 7`: reduce only at the end.
- Use 64-bit accumulators; the sum before reduction does not fit in 32 bits.
- Both arrays are strictly increasing with distinct values, so each two-pointer comparison is unambiguous.
