Both arrays are non-increasing. A pair `(i, j)` is valid when `i <= j` and `nums1[i] <= nums2[j]`, and we want the largest `j - i`, or 0 if none exists. With lengths up to $10^5$, checking all pairs is $10^{10}$ operations. The monotonicity is the whole point, but the naive traps are binary searching `nums2` directly while forgetting it is descending, and returning a negative distance when the best `j` for some `i` lies to its left.

## Approach

The reference reverses `nums2` to make it non-decreasing, then binary searches it for each element of `nums1`:

1. `rev = reversed(nums2)`, which is non-decreasing.
2. For each `i, v` in `nums1`, compute `t = bisect_left(rev, v)`, the first position in `rev` holding a value at least `v`.
3. Convert it back: `j = len(nums2) - 1 - t`, the largest original index whose value is at least `v`.
4. Update `ans = max(ans, j - i)`, starting from 0.
5. Return `ans`.

Because `nums2` is non-increasing, every index up to that `j` also satisfies `nums2[j'] >= v`, and `j` is the largest one, which maximizes the distance for this `i`.

```text
ans = 0
rev = reverse(nums2)          # non-decreasing
for i, v in enumerate(nums1):
    t = first index in rev with rev[t] >= v   # bisect_left
    j = len(nums2) - 1 - t
    ans = max(ans, j - i)
return ans
```

For a fixed `i`, the distance `j - i` grows with `j`, so the best valid `j` is the largest index with `nums2[j] >= v`, provided it is at least `i`. Since `nums2` is non-increasing, that index is exactly `len(nums2) - 1 - bisect_left(rev, v)`: in the reversed array the qualifying values form a suffix, and `bisect_left` finds its first position. If no value qualifies, `t = len(rev)` and `j = -1`, giving a negative distance. If `j < i`, no valid pair exists for this `i`; the difference is negative and cannot raise `ans` above its initial 0. Taking the maximum over all `i` therefore gives the maximum distance, and 0 is correct when no pair is valid.

## Complexity

- **Time:** $O(n_1 \log n_2)$ - one binary search per element of `nums1`.
- **Space:** $O(n_2)$ for the reversed copy; a binary search written directly over the descending array needs $O(1)$ extra.

## Edge cases

- No valid pair: the answer stays 0.
- `i = j` with `nums1[i] <= nums2[i]`: distance 0.
- Every `nums2` value smaller than all of `nums1`: 0.
- Duplicates (allowed by non-increasing): `bisect_left` still finds the boundary of the qualifying suffix.
- Single-element arrays.
- `j < i` for every candidate: negative differences are ignored by `max` with 0.
