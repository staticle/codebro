You are given three integer arrays and must return the distinct values that appear in at least two of them, in any order. Lengths are at most 100 and values at most 100, so almost anything runs fast; the traps are a value repeated twice inside one array - concatenating the arrays and counting occurrences would wrongly promote it - and returning the same value more than once.

## Approach

Reduce each array to a set. Set membership answers the real question - "is this value present in this array?" - independent of multiplicity. Then walk every possible value $1..100$ and keep it if at least two sets contain it. Because values are bounded by 100, a fixed range scan needs no map and visits each candidate exactly once, which also makes the output distinct.

```text
s1, s2, s3 = set(nums1), set(nums2), set(nums3)
res = []
for v in 1..100:
    if (v in s1) + (v in s2) + (v in s3) >= 2:
        res.append(v)
return res
```

For each value `v`, the boolean sum counts how many of the three arrays contain `v` at least once, because each term is one membership test. The filter keeps exactly the values present in two or three arrays - the required condition - and nothing else. The loop ranges over all values that can appear (the constraints bound them by 100), so no qualifying value is missed. Order is unspecified in the problem statement, and sorted order is a valid one.

Duplicates inside an array collapse in its set, so they cannot inflate the membership count.

## Complexity

- **Time:** $O(m_1 + m_2 + m_3 + 100)$ - building three sets, then a constant-range scan.
- **Space:** $O(m_1 + m_2 + m_3)$ - the sets, plus the result.

## Edge cases

- A value in all three arrays: counted once (the sum is 3).
- A value repeated inside one array: still one membership.
- No shared value: returns `[]`.
- All arrays identical: every value in them is returned once.
- Values at the ends of the range (1 and 100): included by the loop bounds.
