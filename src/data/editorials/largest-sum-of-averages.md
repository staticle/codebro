Partition `nums` into at most `k` non-empty contiguous parts and maximize the sum of each part's average. With `n <= 100`, the number of partitions is exponential, so enumeration is the naive trap; a greedy split at the largest drop is also wrong, because a locally good cut can force a poor remainder. The score of a part depends only on its endpoints via a prefix sum, and the suffix problem is self-similar, so the search memoizes on `(start index, parts left)`.

## The key observation

Because every `nums[i]` is positive, splitting a part can only increase the total: if a segment is cut into two, the old average is replaced by two averages whose weighted mean is the old one, so their sum is at least as large. So using all `k` parts (since `k <= n`) is never worse than using fewer, and "at most `k`" can be treated as exactly `k`.

## Approach

1. Build prefix sums `s` with `s[0] = 0` and `s[t] = nums[0] + ... + nums[t-1]`, so the average of `nums[i..j)` is `(s[j] - s[i]) / (j - i)` in `O(1)`.
2. Define `dfs(i, k)` as the best score for the suffix starting at `i` with `k` parts available.
3. If `i == n`, return `0`. If `k == 1`, the only option is the whole suffix, so return its average.
4. Otherwise try every end `j` in `[i+1, n-1]` for the first part, and take the maximum of `average(i, j) + dfs(j, k - 1)`.
5. Memoize on `(i, k)` and return `dfs(0, k)`.

```text
n = len(nums)
s[0] = 0; s[t] = s[t-1] + nums[t-1] for t in 1 .. n
memo = {}

dfs(i, k):
    if i == n: return 0
    if k == 1: return (s[n] - s[i]) / (n - i)
    if (i, k) in memo: return memo[(i, k)]
    best = 0
    for j in i+1 .. n-1:
        best = max(best, (s[j] - s[i]) / (j - i) + dfs(j, k - 1))
    memo[(i, k)] = best
    return best

return dfs(0, k)
```

## Correctness

Claim: `dfs(i, k)` is the maximum score over all partitions of `nums[i..n)` into at most `k` non-empty parts. For `k == 1` there is exactly one non-empty partition, the whole suffix, so its average is optimal; for `i == n` the score is `0`. For `k > 1`, any partition chooses some end `j` for its first part and then partitions `nums[j..n)` into at most `k-1` parts. The loop considers every `j` with at least one element left after it, and the case `j = n` is covered by the `k == 1` base case reached one level deeper; by induction the recursive value is optimal for each `j`, so the maximum is optimal overall. Positivity makes the exactly-`k` and at-most-`k` optima equal.

## Complexity

- **Time:** `O(k n^2)` - `O(nk)` states, each trying `O(n)` split points; prefix-sum averages are `O(1)`.
- **Space:** `O(nk)` for the memo table plus `O(n)` for prefix sums and recursion depth.

## Edge cases

- `k = 1`: the answer is the average of the whole array.
- `k = n`: each element is its own part, so the answer is the sum of `nums`.
- `n = 1`: `dfs(0, 1)` returns the single value.
- Parts must be non-empty; the loop never creates an empty first part, and empty leftovers contribute `0`.
- Large values (`10^4` each): prefix sums can reach `10^6`, still exact in an integer; only averages are fractional.
- The answer is a float; compare with the `10^-6` tolerance.
