We must pick non-empty subsequences of equal length from `nums1` and `nums2` and maximize the sum of element-wise products. Both arrays have up to 500 elements, so enumerating subsequence pairs is hopeless. The classic trap is to build a DP seeded with zeros: that quietly allows empty subsequences and returns 0 when every possible pairing is negative - for `nums1 = [-1,-1]`, `nums2 = [1,1]` the correct answer is -1, not 0. Another trap is treating this like a matching problem and forgetting that elements may be skipped freely.

## The key observation

Process both arrays from left to right. If the last elements `nums1[i-1]` and `nums2[j-1]` are paired, their product is fixed, so the best prefix is either the best pair from the prefix (if it is positive) or an empty prefix (start the pair fresh). Skipping an element on either side is always allowed, which supplies the two other transitions.

## Approach

Let `f[i][j]` be the best dot product using the first `i` elements of `nums1` and the first `j` of `nums2`. Initialize every entry to negative infinity so "no non-empty pair" is never mistaken for a score of 0, then fill:

1. For each `i` from 1 to `m` and `j` from 1 to `n`, compute `v = nums1[i-1] * nums2[j-1]`.
2. Set `f[i][j]` to the maximum of skipping from `nums1` (`f[i-1][j]`), skipping from `nums2` (`f[i][j-1]`), and pairing the current elements with the best prefix: `max(0, f[i-1][j-1]) + v`.
3. Return `f[m][n]`.

```text
f[0..m][0..n] = -infinity
for i = 1..m:
    for j = 1..n:
        v = nums1[i-1] * nums2[j-1]
        f[i][j] = max(f[i-1][j], f[i][j-1], max(0, f[i-1][j-1]) + v)
return f[m][n]
```

By induction, `f[i][j]` is the maximum over all pairs of non-empty equal-length subsequences of the two prefixes. Any optimal pair either avoids index `i-1` of `nums1`, avoids index `j-1` of `nums2`, or ends with both of them. In the last case the preceding part is either empty - better than any negative prefix - or an optimal prefix pair, so `max(0, f[i-1][j-1]) + v` covers it. The three transitions are exhaustive, and each is a valid non-empty pair, so the recurrence is exact. Since `i, j >= 1` always admits a length-one pair, the entries that matter are finite.

## Complexity

- **Time:** $O(mn)$ - one constant-time transition per table cell.
- **Space:** $O(mn)$ for the table; rolling rows reduce it to $O(n)$.

## Edge cases

- All products negative: the answer is the largest single product, never 0, thanks to the negative-infinity initialization.
- Single-element arrays: exactly one pair, `nums1[0] * nums2[0]`.
- Negative times negative is positive, so the DP happily pairs negative values when that helps.
- Zeros: a zero product can be optimal, and `max(0, ...)` lets a pair restart after a negative prefix.
