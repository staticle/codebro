Subarrays of length exactly `k` with pairwise distinct elements qualify, and the best sum among them is the answer, or `0` if none. `n` is up to 10^5 and values are positive. The naive trap is re-checking distinctness and re-summing every window, which is `O(nk)`. A subtler trap is reusing the variable-size sliding window from "longest subarray with distinct elements" - here the length is fixed, so the window must slide exactly one position at a time and can never shrink on its own.

## The key observation

Adjacent windows of the same length differ by one element: the new one enters on the right and the old one leaves on the left. So maintain a frequency map plus the window sum. A window of `k` elements is distinct exactly when the map holds `k` keys - with `k` elements, `k` distinct keys means all of them are different.

## Approach

- Build the frequency map and sum of the first `k` elements; if it has `k` keys, seed the answer with the sum.
- For each `i` from `k` to `n - 1`, add `nums[i]`, remove `nums[i - k]` (deleting the key when its count hits zero), update the sum by the difference, and if the map again has `k` keys, take the maximum.
- Return the answer (`0` if no window qualified).

```text
cnt = frequencies of nums[0..k-1]
s = sum(nums[0..k-1])
ans = s if len(cnt) == k else 0
for i in k..n-1:
    cnt[nums[i]] += 1
    cnt[nums[i-k]] -= 1
    if cnt[nums[i-k]] == 0:
        delete cnt[nums[i-k]]
    s += nums[i] - nums[i-k]
    if len(cnt) == k:
        ans = max(ans, s)
return ans
```

Before iteration `i`, `cnt` and `s` describe the window ending at `i - 1`. Adding the entering element and removing the leaving one makes them describe the window ending at `i`, and `s` changes by exactly those two values. Every length-`k` window is examined once, and `len(cnt) == k` is equivalent to all elements being distinct, so each candidate window is accepted exactly when it is valid. Therefore `ans` is the maximum sum over valid windows, or `0` when there are none.

## Complexity

- **Time:** `O(n)` - each element enters and leaves the map once, with expected `O(1)` map operations.
- **Space:** `O(k)` - the frequency map holds at most `k` keys.

## Edge cases

- `k = 1`: every window is distinct, so the answer is the maximum element.
- `k = n`: the answer is the total sum if all elements are distinct, else `0`.
- All elements equal: no window qualifies, return `0`.
- A duplicate that leaves and re-enters later: counts, not positions, are tracked, so it is handled.
- Large sums: with `k` and values up to 10^5 the sum can reach 10^10, so typed languages need 64-bit integers even though the repository signature says `int`.
