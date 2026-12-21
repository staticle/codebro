The imbalance of an array is the number of adjacent gaps greater than 1 in its sorted version - intuitively, how many missing runs separate its values. Summing it over all subarrays of an array of length up to 1000 means about half a million subarrays; sorting each one would be $O(n^3 \log n)$. The reference instead fixes the left end and grows the right end, maintaining the sorted multiset and its imbalance incrementally.

## The key observation

Sorted, the imbalance counts consecutive pairs with difference greater than 1. When a new value `x` is inserted between its predecessor `h` and successor `k`, exactly one old adjacency disappears - `(h, k)` - and two new ones appear - `(h, x)` and `(x, k)`. The count changes by the gaps among these that exceed 1: `+1` if `x - h > 1`, `+1` if `k - x > 1`, and `-1` if `k - h > 1` (that gap no longer exists). Equal values are harmless: with `bisect_left`, a duplicate neighbour differs by 0, so it never contributes.

## Approach

For each `i`, start with an empty `SortedList` and `cnt = 0`. For each `j >= i`, apply the three adjustments for `nums[j]`, insert it, and add `cnt` - the imbalance of `nums[i..j]` - to the answer.

```text
ans = 0
for i in 0..n-1:
    sl = SortedList(), cnt = 0
    for j in i..n-1:
        k = sl.bisect_left(nums[j]), h = k - 1
        if h >= 0 and nums[j] - sl[h] > 1: cnt += 1
        if k < len(sl) and sl[k] - nums[j] > 1: cnt += 1
        if h >= 0 and k < len(sl) and sl[k] - sl[h] > 1: cnt -= 1
        sl.add(nums[j])
        ans += cnt
return ans
```

Invariant: just before inserting `nums[j]`, `sl` is the sorted multiset of `nums[i..j-1]` and `cnt` equals its imbalance. The insertion replaces the adjacency `(sl[h], sl[k])`, when both exist, with `(sl[h], x)` and `(x, sl[k])`; the three conditionals add exactly the indicator of each new gap and subtract the old one. No other adjacency changes, and duplicates create zero-length gaps that are correctly not counted, so `cnt` becomes the imbalance of `nums[i..j]` and is accumulated once for that subarray. Every subarray corresponds to exactly one `(i, j)` pair, so the total is exact.

## Complexity

- **Time:** $O(n^2 \log n)$ - $n(n+1)/2$ insertions, each $O(\log n)$ in a `SortedList`.
- **Space:** $O(n)$ for the sorted list.

## Edge cases

- All equal values: every imbalance is `0`, so the answer is `0`.
- Consecutive values `1..n`: no gap exceeds 1, so the answer is `0`.
- `[1, 3]`: the single subarray has imbalance `1`.
- `[1, 1, 3]`: returns `2` - the two subarrays spanning the gap each count once.
- Single element: `0`.
- A gap can be created and destroyed as `j` grows; the incremental counter handles both directions.
