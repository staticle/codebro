Given an integer array `nums` and an integer `k`, count the non-empty contiguous subarrays whose sum equals `k`. Values may be negative, and the array can have `2 * 10^4` elements. The naive trap is a sliding window: with negative numbers a longer window can have a smaller sum, so the usual monotonicity argument collapses. Enumerating all subarrays is `O(n^2)` - up to four hundred million sums. Prefix sums turn "sum of a subarray" into a difference of two prefix values, and counting equal differences becomes a single hash-map sweep.

## Approach

1. Let $s_i$ be the sum of the first $i$ elements, with $s_0 = 0$. The subarray `nums[j..i-1]` sums to $s_i - s_j$.
2. The condition $s_i - s_j = k$ is equivalent to $s_j = s_i - k$.
3. Sweep left to right, keeping a map `cnt` from prefix value to how many times it has occurred, initialized with `{0: 1}` for the empty prefix.
4. For each element `x`: add it to the running sum `s`, add `cnt[s - k]` to the answer, then increment `cnt[s]`.

```text
subarraySum(nums, k):
    cnt = {0: 1}
    ans = 0
    s = 0
    for x in nums:
        s += x
        ans += cnt[s - k]
        cnt[s] += 1
    return ans
```

Invariant after processing the first `i` elements: `cnt` holds the multiplicity of each value among $s_0, \ldots, s_i$, and `ans` equals the number of pairs $j < i' \le i$ with $s_{i'} - s_j = k$ - that is, the number of valid subarrays inside the processed prefix. When `x = nums[i]` is read, `s` becomes $s_{i+1}$; the new subarrays ending at `i` are exactly those whose start `j` satisfies $s_j = s_{i+1} - k$, and `cnt` counts each such `j` with its multiplicity. Adding $s_{i+1}$ to `cnt` then restores the invariant. The initial entry `{0: 1}` represents the empty prefix, which is what makes subarrays starting at index 0 countable.

## Complexity

- **Time:** `O(n)` expected - one hash lookup and one insertion per element.
- **Space:** `O(n)` for the map, which holds at most `n + 1` distinct prefix values.

## Edge cases

- `k = 0`: counts zero-sum subarrays; repeated equal prefixes are exactly what the multiplicities capture.
- Negative values: prefix sums need not be increasing, but the map handles them in any order.
- The whole array: counted when $s_n - 0 = k$, via the empty-prefix entry.
- A single element equal to `k`: counted.
- Duplicate prefix sums: a set would undercount; the map stores counts.
- Empty subarrays are excluded - `cnt` is queried before the current prefix is inserted, so only `j < i` pairs count.
