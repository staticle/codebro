Count the pairs `(i, j)` with `i < j` and `nums[i] > nums[j]` in an array of up to 50,000 integers. The direct double loop is `O(n^2)` - roughly 1.25 billion comparisons at the limit - so it cannot pass. The reference solution is a merge sort that counts the pairs it unstacks while merging.

## Approach

`merge_sort(l, r)` sorts the slice `nums[l..r]` and returns the number of reverse pairs whose two indices both lie in it:

- If `l >= r` the slice has at most one element, so return 0.
- Split at `mid = (l + r) >> 1` and add the counts from both halves.
- Merge the two sorted halves. When the right element `nums[j]` is strictly smaller than the left element `nums[i]`, it is smaller than every remaining left element (the left half is sorted), so `mid - i + 1` new pairs are counted at once. When `nums[i] <= nums[j]`, take the left element instead - equal values must not be counted, and taking left keeps the merge stable.

```text
merge_sort(l, r):
    if l >= r: return 0
    mid = (l + r) >> 1
    ans = merge_sort(l, mid) + merge_sort(mid + 1, r)
    t = []
    i, j = l, mid + 1
    while i <= mid and j <= r:
        if nums[i] <= nums[j]:
            t.append(nums[i]); i += 1
        else:
            ans += mid - i + 1
            t.append(nums[j]); j += 1
    t.extend(nums[i .. mid])
    t.extend(nums[j .. r])
    nums[l .. r] = t
    return ans
```

The invariant is: when `merge_sort(l, r)` returns, `nums[l..r]` is sorted and the returned value is exactly the number of reverse pairs inside it. The recursive calls establish it for both halves. During the merge, a pair spanning the halves is counted exactly when its right endpoint is emitted, and the `mid - i + 1` term counts all left elements still pending - each is `>= nums[i] > nums[j]`. When `nums[i] <= nums[j]` is emitted, `nums[i]` forms no cross pair with any remaining right element, since those are all `>= nums[j]`. Every cross pair is therefore counted once, and the merged slice is sorted.

## Complexity

- **Time:** `O(n log n)` - `log n` merge levels, each doing linear work.
- **Space:** `O(n)` for the temporary arrays (the recursion itself is `O(log n)` deep).

## Edge cases

- Empty array or a single element: returns 0.
- Duplicate values: `>` is strict, so equal pairs are not counted - the `<=` branch is what guarantees this.
- Already sorted input: every merge takes from the left, so the count stays 0.
- Fully reversed input: the maximum, `n(n-1)/2` - about 1.25e9 at `n = 50000`, which fits a signed 32-bit int but is safely held in 64 bits.
- Negative numbers: only comparisons matter; nothing depends on the values being positive.
- The input array is sorted in place as a side effect; callers must not rely on its original order.
