A subarray is good when the absolute difference of its first and last element is exactly `k`, and we want the largest sum among good subarrays. Length is up to 10^5 and values reach 10^9, so sums need 64-bit integers and enumerating all `O(n^2)` subarrays - about 5 * 10^9 of them - is too slow. Two tempting shortcuts are wrong: Kadane-style DP does not apply because the endpoint condition is not a local property you can extend, and a sliding window is invalid because neither the sum nor the endpoint difference is monotone as the window grows. The structure that does help is the prefix sum.

## The key observation

Let `P[i]` be the sum of the first `i` elements (`P[0] = 0`). The sum of `nums[j..i]` is `P[i+1] - P[j]`, and the subarray is good iff `nums[j]` differs from `nums[i]` by `k`. So for each right endpoint `i` we want the smallest `P[j]` among previous starts `j` whose value is `nums[i] - k` or `nums[i] + k`. A hash map from value to the smallest prefix sum recorded at a start with that value answers that in `O(1)`.

## Approach

Initialize the map with `{nums[0]: 0}` - index 0 starts after prefix sum 0 - and `s = 0`. For each `i`, add `nums[i]` to `s` (now `s = P[i+1]`) and look up `nums[i] - k` and `nums[i] + k`; if present, the candidate sum is `s - stored`. Afterwards, offer index `i+1` as a future start: insert `nums[i+1]` with value `s` if it is absent or if `s` is smaller than the stored prefix. Track the best candidate and return 0 if none appeared.

```text
ans = -infinity
p = { nums[0]: 0 }
s = 0
for i in 0 .. n-1:
    s += nums[i]
    if nums[i] - k in p: ans = max(ans, s - p[nums[i] - k])
    if nums[i] + k in p: ans = max(ans, s - p[nums[i] + k])
    if i + 1 < n and (nums[i+1] not in p or p[nums[i+1]] > s):
        p[nums[i+1]] = s
return ans == -infinity ? 0 : ans
```

Invariant: at the start of iteration `i`, for every value `v`, `p[v]` is the minimum `P[j]` over `0 <= j <= i` with `nums[j] = v`. The initialization covers `j = 0`; the final insertion adds `j = i+1` with `P[i+1]` only when it improves the minimum. Therefore any good subarray ending at `i` has sum `s - P[j] <= s - p[nums[i] +/- k]`, and the bound is attained by the stored start, so the maximum over `i` is exactly the maximum good-subarray sum. Every good subarray is examined at its right endpoint.

## Complexity

- **Time:** `O(n)` expected - one hash lookup and insert per element.
- **Space:** `O(n)` for the map, which can hold one entry per distinct value.

## Edge cases

- All values negative: the answer is negative (example 3 gives -6), so the "none" sentinel must not be 0.
- No pair of elements differs by `k`: no candidate, return 0.
- Duplicate values: only the smallest prefix sum per value is kept, which is always the best start.
- `k` larger than any difference in the array: 0.
- 64-bit sums: `n * 10^9` overflows 32 bits; use `long`/`int64`.
