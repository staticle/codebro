We have two arrays and may connect equal values with straight lines between the two rows. Lines may not cross (not even at endpoints), and each index may be used at most once. We want the maximum number of lines. With arrays of length up to 500, greedy matching is the trap: matching the first equal pair left to right can consume an index that blocks several later lines - e.g. `nums1 = [1, 2, 3]`, `nums2 = [2, 3, 1]`, where matching the `1`s immediately leaves only one line instead of two. The reference recognizes the problem as a classic one.

## The key observation

Take any set of non-crossing lines and read the endpoints from left to right. Non-crossing means the matched indices in `nums1` are increasing and, in the same order, the matched indices in `nums2` are increasing too. So the lines correspond exactly to a common subsequence of the two arrays - and conversely, any common subsequence can be drawn without crossings. The answer is therefore the length of the longest common subsequence.

## Approach

Let `f[i][j]` be the LCS length of the first `i` elements of `nums1` and the first `j` of `nums2`:

1. If `nums1[i-1] == nums2[j-1]`, extend the best matching of the prefixes without those two elements: `f[i][j] = f[i-1][j-1] + 1`.
2. Otherwise at least one of the two last elements is unused, so `f[i][j] = max(f[i-1][j], f[i][j-1])`.
3. Fill the table row by row and return `f[m][n]`.

```text
f[0][*] = f[*][0] = 0
for i in 1..m:
    for j in 1..n:
        if nums1[i-1] == nums2[j-1]:
            f[i][j] = f[i-1][j-1] + 1
        else:
            f[i][j] = max(f[i-1][j], f[i][j-1])
return f[m][n]
```

The invariant is that `f[i][j]` is exactly the LCS length of the two prefixes, proved by induction on `i + j`. If the last elements are equal, an optimal common subsequence can always be assumed to pair them (exchange argument), giving the `+1` recurrence. If they differ, no common subsequence uses both last elements, so an optimal one omits at least one, which is covered by the two `max` terms. The base row and column are zero. Since every non-crossing line set is a common subsequence and vice versa, the table's final entry is exactly the maximum number of lines.

## Complexity

- **Time:** $O(m \cdot n)$ - one state per prefix pair, constant work each.
- **Space:** $O(m \cdot n)$ for the table; it can be reduced to $O(n)$ by keeping only the previous row, since each row depends on the row above.

## Edge cases

- No common values: the table stays zero and no line can be drawn.
- All values equal: the answer is $\min(m, n)$, limited by the shorter array.
- One array of length 1: the answer is 1 if the value appears in the other array, else 0.
- Duplicate values: order still matters - the DP only pairs positions with increasing indices on both sides.
- A repeated value appears on both sides several times: the DP explores every pairing, so the best one wins.
