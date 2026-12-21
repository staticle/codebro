`nums2` is a permutation-with-duplicates of `nums1`, and we must return an index mapping: for each position `i` in `nums1`, an index `j` where `nums2[j] == nums1[i]`. Any valid answer is accepted. The naive trap is searching `nums2` for each element, which is `O(n^2)` - harmless at `n <= 100` but pointless. Since the value itself identifies where it lives, one hash map from value to an index in `nums2` answers every query in constant time.

## Approach

1. Build `pos`: for each index `j` of `nums2`, set `pos[nums2[j]] = j`. With duplicates, later occurrences overwrite earlier ones, which is fine.
2. For each `x` in `nums1`, append `pos[x]`.

```text
pos = {}
for j, x in enumerate(nums2):
    pos[x] = j
return [pos[x] for x in nums1]
```

Because `nums2` is an anagram of `nums1`, every value appearing in `nums1` also appears in `nums2`, so each lookup is defined. By construction `nums2[pos[x]] == x`, so the returned mapping satisfies the required condition at every index. Nothing requires the chosen indices to be distinct: when a value repeats, equal values are interchangeable, so reusing the one stored index is still a valid mapping. (If the judge demanded a bijection between occurrences, a queue of indices per value would be needed, but the problem explicitly allows any answer.)

## Complexity

- **Time:** `O(n)` expected - one pass over each array with constant-time hash operations.
- **Space:** `O(n)` for the map, holding at most `n` distinct values.

## Edge cases

- Duplicates in both arrays: the stored index is shared, still valid.
- All elements equal: every mapping entry is the same index.
- Identical arrays: the map yields the identity mapping.
- A single element: returns `[0]`.
- Values up to `10^5`: hashing handles them directly; no array-sized table is required.
- Multiple valid answers exist; the map deterministically returns one of them.
