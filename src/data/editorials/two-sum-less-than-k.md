Given `nums` and `k`, find the largest pair sum that is strictly less than `k`, using two different indices, or `-1` if none exists. Checking all pairs is $O(n^2)$, which passes for $n \le 100$ but hides the intended idea. Naive shortcuts fail: the two largest values may exceed `k`, and the two smallest may be far from optimal. Sorting first turns the search for a partner into a monotone scan.

## Approach

Sort `nums` ascending and use two pointers:

1. Set `i = 0`, `j = n - 1`, `ans = -1`.
2. While `i < j`, compute `s = nums[i] + nums[j]`.
3. If `s < k`, then `s` is the largest sum with `i` as the smaller index (the array is sorted), so record it and increment `i` to try a larger left value.
4. Otherwise `s >= k`: `j` is too large for any `i' >= i` (their sums are even larger), so decrement `j`.
5. Return `ans`.

The Python reference binary-searches for the largest partner of each `i` instead of moving `j`, but it uses the same sorted structure: the two-pointer scan performs all those searches at once.

```text
sort(nums)
ans = -1
i = 0; j = n - 1
while i < j:
    s = nums[i] + nums[j]
    if s < k:
        ans = max(ans, s)
        i += 1
    else:
        j -= 1
return ans
```

At every step the algorithm discards only pairs that cannot beat the best possible answer: when `s >= k`, every pair `(i', j)` with `i' >= i` has a sum at least as large, so `j` can never be the larger index of a valid pair again; when `s < k`, `nums[j]` is the best partner for `i`, so no other pair with this `i` can do better and `i` can be retired. Each iteration removes one index, so the scan ends, and the maximum recorded is the maximum over all pairs.

## Complexity

- **Time:** $O(n \log n)$ for sorting plus $O(n)$ for the scan.
- **Space:** $O(1)$ extra beyond the sort.

## Edge cases

- `n = 1`: no pair, `-1`.
- No pair below `k`: `-1` (e.g. `[10, 20, 30], k = 15`).
- A pair summing exactly `k` is rejected by the strict `<`.
- Duplicates: two equal values at different indices are a valid pair.
- Negative values would still work, since only sorted order matters.
