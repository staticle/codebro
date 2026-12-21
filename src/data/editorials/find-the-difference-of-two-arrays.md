Given two integer arrays, return two lists: the distinct values of `nums1` that do not occur in `nums2`, and the distinct values of `nums2` that do not occur in `nums1`. Order is irrelevant, and values lie in $[-1000, 1000]$. Lengths are at most 1000, so even quadratic code passes, but the naive traps are the nested scan (wasteful in general) and, more importantly, duplicates: `[1,2,3,3]` must report `3` once, not twice, and a value present in both arrays must be excluded from both lists even if it appears multiple times.

## Approach

Reduce each array to a set, then take the two set differences. The reference is exactly two lines: `s1, s2 = set(nums1), set(nums2)` followed by `return [list(s1 - s2), list(s2 - s1)]`. A counting array over the bounded value range would also work, but sets do not depend on the range and stay linear for any values.

```text
s1 = set(nums1)
s2 = set(nums2)
return [list of x in s1 with x not in s2,
        list of x in s2 with x not in s1]
```

Set difference contains exactly the distinct values present in one set and absent from the other, so each required value appears once and no forbidden value appears. Sets collapse duplicates before the comparison, which is what makes the multiplicity question disappear: membership is all that matters to the problem. The order of the lists is unspecified - the problem accepts any order - so no sorting is needed, and the output preserves whatever iteration order the set provides.

## Complexity

- **Time:** $O(n + m)$ expected - building two sets and diffing them, with hashing.
- **Space:** $O(n + m)$ for the sets and the output.

## Edge cases

- Identical arrays: `[[], []]`.
- Fully disjoint arrays: every distinct value of each is returned.
- Duplicates in one array: collapsed to one occurrence.
- A value repeated in both: excluded from both answers.
- Negative values: sets handle them like any other integer.
- One array a subset of the other: the larger one's extra values are the only output.
