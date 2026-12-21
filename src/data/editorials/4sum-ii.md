Four arrays of length `n` (with `n <= 200`); count index quadruples whose values sum to zero. The naive quadruple loop is `n^4 = 1.6 * 10^9` - too slow. Because the arrays are independent, the indices split cleanly into two halves, so pair sums can be counted once and looked up instead of recomputed.

## Approach

- Build a frequency map of `a + b` for every pair from `nums1` and `nums2`: `n^2` insertions, with duplicates stored as counts.
- For every pair `c + d` from `nums3` and `nums4`, add the number of first-half pairs whose sum is `-(c + d)`.
- Multiplicities matter: this is a map from sum to count, not a set, because different index pairs can share a sum.

```text
cnt = empty map
for a in nums1:
    for b in nums2:
        cnt[a + b] += 1
ans = 0
for c in nums3:
    for d in nums4:
        ans += cnt.get(-(c + d), 0)
return ans
```

Every quadruple `(i, j, k, l)` maps to a pair sum `s = nums1[i] + nums2[j]` and a second sum `t = nums3[k] + nums4[l]`. It is counted exactly when `s + t = 0`: the lookup of `-t` contributes precisely the number of `(i, j)` pairs having that sum. The split of indices into the first and second pair is unique, so no quadruple is counted twice or missed. The empty-map default of zero correctly contributes nothing when no complementary pair exists.

## Complexity

- **Time:** `O(n^2)` expected - two double loops with `O(1)` hash operations.
- **Space:** `O(n^2)` for the pair-sum map.

## Edge cases

- All zeros with `n = 1`: one quadruple, returns `1`.
- Duplicate values: counts handle them; a set would undercount.
- Negative numbers: sums and complements are just integers.
- No complementary pair: every lookup misses, returns `0`.
- The maximum count `200^4 = 1.6 * 10^9` fits signed 32-bit, but a wider accumulator is safer.
- Individual values near `2^28`: pair sums fit comfortably in 32 bits.
