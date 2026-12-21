Two equal-length arrays, values from $-10^5$ to $10^5$; find pairs `(i, j)` with `nums1[i] == nums2[j]` and minimize `i + j`, or return -1 if there are none. The naive trap is testing every pair - $O(n^2)$ comparisons, hopeless at $n = 10^5$ - or sorting, which destroys the index information the answer is built from.

## Approach

A common value contributes `i + j` from any matching pair, and for a fixed value the best choice is its *earliest* index in each array: smaller indices always give a smaller sum, so later occurrences of the same value can never help. Store, for every value, the first index where it appears in `nums2` - later duplicates cannot improve it, so overwrite nothing. Then scan `nums1` left to right and, for each element present in the map, fold `i + d[x]` into the running minimum.

```text
d = map value -> index, from one pass over nums2, keeping the first index
ans = +infinity
for i, x in nums1:
    if x in d:
        ans = min(ans, i + d[x])
return ans if ans < +infinity else -1
```

The invariant is that `d` maps each value to its minimum index in `nums2`: inserting only on absence guarantees this, and any pair `(i, j)` with `nums1[i] == nums2[j]` satisfies `j >= d[nums1[i]]`, so the enumerated candidates `i + d[x]` lower-bound the true optimum for each `i` and hit it exactly when `j` is the first occurrence. Taking the minimum over all `i` therefore computes the true minimum index sum. Since every index pair achieving the minimum has `j` equal to the first occurrence of that value, no candidate is missed and no spurious smaller sum is introduced. The sentinel check converts "no common value" into -1; values are bounded, so a map (or any array indexed by value) works without hashing surprises.

## Complexity

- **Time:** $O(n)$ - two linear passes with constant-time map operations.
- **Space:** $O(n)$ for the map of distinct values.

## Edge cases

- No common element: the sentinel survives and the function returns -1.
- A value repeated in `nums2`: only its first index is stored; later ones are correctly ignored.
- Both arrays identical: `i + i` candidates; the minimum is at `i = 0`, giving 0.
- Negative values: used as map keys like any integer - the bound $[-10^5, 10^5]$ just keeps them small.
- Minimum sum can be as low as 0 and as high as $2(n-1)$; plain integers suffice.