Like the unique-intersection problem, but multiplicities count: each value appears in the result exactly $\min(c_1(x), c_2(x))$ times, where $c_1$ and $c_2$ are its counts in the two arrays. Inputs are small (at most 1000 elements each, values in `0..1000`), and order is unspecified. The naive trap is reusing the set solution, which collapses duplicates, or a double loop that matches one element of `nums1` against several elements of `nums2` and overcounts.

## Approach

Count one array, then scan the other:

1. Build a frequency table of `nums1` - a `Counter` in Python, an `unordered_map` in C++.
2. For each `x` in `nums2`: if the count of `x` is positive, append `x` and decrement it.
3. Return the appended list.

```text
cnt = frequency map of nums1
ans = []
for x in nums2:
    if cnt[x] > 0:
        ans.append(x)
        cnt[x] -= 1
return ans
```

The decrement is the multiplicity logic: once `nums1`'s supply of `x` is exhausted, further copies in `nums2` are ignored. The C++ version writes the test as `if (cnt[x]-- > 0)`, which decrements even a zero count into `-1`; that is harmless because the count is never consulted again for a value that has already run out.

Each value `x` is emitted exactly once per copy of `x` in `nums2` while the counter is still positive, which is exactly $\min(c_1(x), c_2(x))$ times - the definition of the intersection multiset. Nothing else can be emitted, because the counter starts at $c_1(x)$ and only decreases.

The classic follow-ups point at the same trade-off. If the arrays are already sorted, two pointers walk them in `O(n + m)` time with `O(1)` extra space. If one array is much smaller, counting the smaller one minimizes memory. If one array lives on disk, you can stream it past the in-memory counter instead of loading it whole.

## Complexity

- **Time:** `O(n + m)` - one pass over each array, constant expected work per element.
- **Space:** `O(u)` for the counter, where `u` is the number of distinct values in `nums1` (at most `min(n, 1001)`).

## Edge cases

- Mixed duplicates: `[1,2,2,1]` with `[2,2]` gives `[2,2]`.
- No common value: empty list.
- All elements equal: `[4,4]` with `[4]` gives one `4`.
- One array much smaller: counting the smaller array would use less memory.
- Repeated values beyond the smaller count: capped by the decrement.
- Order is unspecified, so the scan order of `nums2` is a valid answer.
