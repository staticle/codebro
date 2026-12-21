For every window of length `k`, find the shortest contiguous segment that must be sorted for the whole window to become non-decreasing; a sorted window needs length 0. With `n <= 1000` the per-window budget is generous, but the naive trap is still to sort each window or to look only at adjacent inversions - an element can be out of place with respect to a far element, as in `[2, 1, 3, 0]`, where the answer is the whole window, not the two adjacent swaps.

## The key observation

For a window `[i, j]`, the minimal segment is bounded by two indices: `r`, the last index smaller than some element to its left, and `l`, the first index larger than some element to its right. Everything before `l` is already in order with respect to everything after it, and symmetrically after `r`, so sorting `[l, r]` is enough - and no shorter segment can be, since the offending pairs at `l` and `r` both straddle any smaller segment.

## Approach

Scan each window once from both ends simultaneously. Walking `p` left to right, track the running maximum: if `nums[p] < max`, set `r = p` (the last such `p` wins). Walking from the right with mirror index `q = j - p + i`, track the running minimum: if `nums[q] > min`, set `l = q` (the smallest such `q` wins because `q` decreases). Return `0` if no violation was found, else `r - l + 1`.

```text
answer(window i..j):
    mi = +inf; mx = -inf
    l = -1; r = -1
    for p in i..j:
        if nums[p] < mx: r = p
        else: mx = nums[p]
        q = j - p + i
        if nums[q] > mi: l = q
        else: mi = nums[q]
    return 0 if r == -1 else r - l + 1

return [answer(i, i+k-1) for i in 0 .. n-k]
```

Why the segment works: after sorting `[l, r]`, the prefix is non-decreasing and each of its elements is at most every later element (that is what `l` being the first violation implies), the segment is sorted, and the suffix is non-decreasing and at least everything before it. Why it is minimal: if a segment excluded `r`, the larger element to the left of `r` and `nums[r]` would both stay put - the multiset before `r` is unchanged - so the window would remain unsorted; the same argument applies to `l`. Hence `[l, r]` is the shortest choice.

## Complexity

- **Time:** `O(n k)` - one linear scan per window, `n - k + 1` windows.
- **Space:** `O(1)` besides the output.

## Edge cases

- `k = 1`: every window is sorted, all zeros.
- Already sorted window: `r` stays `-1`, answer 0.
- Strictly decreasing window: answer `k`.
- Duplicates: comparisons are strict, so equal neighbors are not violations, matching non-decreasing order.
- Two swapped neighbors: answer 2.
- A window with one far inversion: the full span between the pair is returned.
