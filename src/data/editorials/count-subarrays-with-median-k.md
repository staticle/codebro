You are given a permutation-like array of distinct integers `1..n` and a value `k` that appears in it. Count the non-empty subarrays whose median is exactly `k`, where the median of an even-length array is the left middle element after sorting.

Enumerating subarrays and sorting each is $O(n^2 \log n)$ or worse, far too slow for large `n`. A subtler trap is using the usual "median = k" test for the odd case only: even-length subarrays need a different balance, and missing that undercounts.

## The key observation

Every subarray containing `k` splits uniquely into a left part, the center `k`, and a right part. Let `L` be the number of elements below `k` and `G` the number above it in the whole subarray. Sorted, `k` sits at position `L + 1`.

- For odd length `L + G + 1`, the median position is `(L + G + 2) / 2`, so `k` is the median iff `L = G`.
- For even length, the left middle position is `(L + G + 1) / 2`, so `k` is the median iff `L + 1 = G`.

With balance `b = G - L`, both conditions collapse to `b` being `0` or `1`. Balances of the left and right parts add, so the problem becomes counting pairs of left/right balances summing to `0` or `1`.

## Approach

Locate the index `i` of `k`. Walk right from `i`, accumulating `x` (`+1` for a value above `k`, `-1` below) and storing the frequency of each right-prefix balance in a counter. A right prefix alone (left empty) is a valid subarray when `0 <= x <= 1`. Then walk left, accumulating the left balance, and combine: for each left suffix balance `x`, the right balances that finish a valid subarray are `-x` and `1 - x`.

```text
i = index of k
cnt = Counter()
ans = 1                    // the subarray [k]
x = 0
for v in nums[i+1:]:
    x += 1 if v > k else -1
    if 0 <= x <= 1: ans += 1
    cnt[x] += 1

x = 0
for j = i-1 down to 0:
    x += 1 if nums[j] > k else -1
    if 0 <= x <= 1: ans += 1
    ans += cnt[-x] + cnt[1-x]
return ans
```

`cnt[x]` is the number of right prefixes with balance `x`. Each subarray containing `i` corresponds to exactly one left suffix and one right prefix, so counting pairs is exact; the two standalone loops cover the empty side, and `[k]` is counted once at the start. Because the decomposition is unique and we only pair balances summing to `0` or `1`, no subarray is counted twice and every median-`k` subarray is counted.

## Complexity

- **Time:** $O(n)$ - one pass right, one pass left, with constant-time map operations.
- **Space:** $O(n)$ - the counter holds at most `n` distinct balances (the C++ reference uses an array of size `2n + 1`).

## Edge cases

- The single element `[k]` - always counted, even at an array end.
- `k` at index `0` or `n - 1` - one side is empty; the standalone checks handle it.
- Even-length subarrays - covered by balance `1`, where `k` is the left middle.
- All other elements greater than `k` - balances are positive and only pairs summing to `0`/`1` survive.
- Negative balances - stored normally; the counter lookup uses `-x` and `1-x`.
- Values are distinct, so each element is unambiguously above or below `k`.
