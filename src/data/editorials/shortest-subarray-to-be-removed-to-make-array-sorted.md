We may delete exactly one contiguous block - possibly empty - from `arr`, and the elements that remain must be non-decreasing. Return the length of the shortest such block. With $n$ up to $10^5$, trying every subarray and re-checking sortedness is $O(n^3)$ and hopeless. The structure to exploit is that whatever we keep is a prefix of `arr` followed by a suffix: the deleted block is exactly the gap between them.

## Approach

- Scan from the left while `arr[i] <= arr[i+1]`. This gives `i`, the last index of the longest non-decreasing prefix.
- Scan from the right while `arr[j-1] <= arr[j]`. This gives `j`, the first index of the longest non-decreasing suffix.
- If `i >= j`, prefix and suffix overlap, the whole array is sorted, and the answer is 0.
- Otherwise record two baseline answers: keep only the prefix (remove `n - i - 1`) or keep only the suffix (remove `j`).
- For each `l` from 0 to `i`, treat `arr[0..l]` as the kept prefix. Binary search the suffix for the first `r >= j` with `arr[r] >= arr[l]`; keeping `arr[0..l]` and `arr[r..n-1]` removes `r - l - 1` elements. Keep the minimum.

```text
i = 0
while i + 1 < n and arr[i] <= arr[i + 1]: i += 1
j = n - 1
while j - 1 >= 0 and arr[j - 1] <= arr[j]: j -= 1
if i >= j: return 0
ans = min(n - i - 1, j)
for l in 0..i:
    r = first index in [j, n] with arr[r] >= arr[l]
    ans = min(ans, r - l - 1)
return ans
```

Any result of one deletion is `arr[0..l]` concatenated with `arr[r..n-1]`, where `r - l - 1` is the removed length. For it to be sorted, the kept prefix must be non-decreasing, so `l <= i`; the kept suffix must be non-decreasing, so `r >= j`; and the junction needs `arr[l] <= arr[r]`. Because the suffix is already non-decreasing, feasibility is monotone in `r`: once `arr[r] >= arr[l]`, every larger index works too. The binary search therefore finds the smallest feasible `r`, which is the shortest removal for that `l`. The baselines cover an empty prefix or suffix, and every valid kept pair appears in some iteration, so the minimum over all of them is optimal.

## Complexity

- **Time:** `O(n log n)` - two linear scans plus a binary search for each prefix ending.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Already sorted: the scans meet (`i >= j`) and the answer is 0.
- Strictly decreasing: only one element can remain, so the answer is `n - 1`.
- `n = 1`: 0.
- Duplicates: comparisons use `<=`, so equal neighbors are fine.
- The optimal block may be empty or flush with either end of the array.
- Values up to $10^9$: only comparisons are used, no arithmetic.
