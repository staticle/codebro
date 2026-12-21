Given two integer arrays `nums1` and `nums2`, return `[answer1, answer2]`, where `answer1` counts indices `i` with `nums1[i]` present somewhere in `nums2` and `answer2` is the symmetric count. Both arrays have at most 100 elements with values in `[1, 100]`. The naive trap is returning the intersection of the arrays - the distinct common values - instead of counting indices: duplicates in one array each count separately, and the two answers can differ. For `nums1 = [2,3,2]` and `nums2 = [1,2]` the correct result is `[2,1]`, not `[1,1]`.

## Approach

Build membership sets for both arrays (the C++ reference uses boolean tables of size 101), then sum membership over the original arrays - not over the sets.

```text
present1 = set(nums1)
present2 = set(nums2)
answer1 = count of x in nums1 where x in present2
answer2 = count of x in nums2 where x in present1
return [answer1, answer2]
```

`answer1` is by definition the number of indices `i` such that `nums1[i]` exists in `nums2`, and `nums1[i] in present2` is exactly that predicate; the symmetric argument gives `answer2`. Iterating over the original arrays, rather than over the sets, is what makes duplicates count once per index: the set answers existence, the array supplies the multiplicities.

## Complexity

- **Time:** `O(n + m)` expected with hash sets, `O(n + m)` with a fixed 101-entry boolean table.
- **Space:** `O(n + m)` for the two sets, or `O(101)` for the tables.

## Edge cases

- Disjoint arrays: `[0,0]`.
- Identical arrays: `[n, m]`.
- `nums1 = [2,3,2], nums2 = [1,2]`: `[2,1]` - the duplicate 2 counts twice in `answer1`, and the single 2 in `nums2` counts once.
- No values shared in one direction: that answer is 0 while the other may still be positive.
- Values are bounded by 100, so a fixed-size table is a valid alternative to a hash set.
- Both arrays containing every value: each answer is simply its array's length.
