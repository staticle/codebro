Return the distinct values that appear in both arrays, in any order. Both arrays hold at most 1000 elements with values in `0..1000`. The naive trap is a double loop that appends matches without deduplicating: `[2,2]` intersected with `[2,2]` must produce `[2]` once, and a value repeated in one array must not be emitted repeatedly. A second trap is forgetting that the result is a set, so order does not matter and comparisons must not depend on it.

## Approach

The reference deduplicates one side, then probes it with the other:

1. Build the set of values in `nums1`. Python uses `set(nums1)`; C++ uses a boolean array of size 1001 because the value range is bounded.
2. Iterate `nums2`; whenever a value is present, emit it and remove it from the set.
3. Return the collected values.

```text
present = set(nums1)
ans = []
for x in nums2:
    if x in present:
        ans.append(x)
        remove x from present
return ans
```

Removing after emitting is the entire dedupe: the first occurrence of `x` in `nums2` that also exists in `nums1` is emitted, and later occurrences find the set already drained. The Python one-liner `list(set(nums1) & set(nums2))` is the same idea with both sides deduplicated up front, and the C++ boolean-array version is the same idea with a fixed-size table instead of a hash set - clearing the flag after the push plays the role of the removal.

A value `x` ends up in the answer if and only if `x` is in `nums1` and in `nums2`: the set holds exactly the values of `nums1`, and it is drained by at most one emission per value. So the output is exactly the intersection, each value once. The emission order follows `nums2`, which is acceptable because any order is allowed.

## Complexity

- **Time:** `O(n + m)` expected with hash sets, or `O(n + m + V)` with the boolean array, where `V = 1001`.
- **Space:** `O(n)` for the set, or `O(V)` for the array.

## Edge cases

- Disjoint arrays: empty result.
- Duplicates in both arrays: emitted once.
- Duplicates in only one: collapsed by the set.
- Values `0` and `1000`: inside the boolean array's bounds.
- Arrays of very different lengths: the algorithm is symmetric in cost.
- Empty result is returned as an empty array, not `null`.
