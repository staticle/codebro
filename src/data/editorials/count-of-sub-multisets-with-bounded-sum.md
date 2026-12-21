We count unordered selections where each distinct value `x` may appear 0 to `occ[x]` times, and the sum must land in `[l, r]`. Since order does not matter, group equal numbers: this is a bounded knapsack over distinct values. The naive transition - for each value `x`, `dp'[i] = sum over t in 0..occ[x] of dp[i - t*x]` - costs `O(occ[x] * r)` per value; with total sum and `r` both up to `2 * 10^4`, the worst case is hundreds of millions of additions. The reference removes the inner loop with prefix sums along residue classes.

## The key observation

For a fixed value `x`, indices `i, i-x, i-2x, ...` form one residue class. The bounded transition is a sliding window of at most `occ[x] + 1` consecutive terms of `dp` along that class. Define `stride[i] = dp[i] + dp[i-x] + dp[i-2x] + ...` (a prefix sum computed in place with `stride[i] += stride[i-x]`). Then the sum of the last `occ[x] + 1` terms is `stride[i] - stride[i - (occ[x]+1)*x]` when that index exists, and just `stride[i]` otherwise. Zeros are special: they add nothing to the sum, but there are `occ[0] + 1` ways to choose how many to include, so the final count is multiplied by that.

## Approach

- `dp = [1, 0, ..., 0]` of length `r + 1`; `dp[s]` = number of sub-multisets of the processed values with sum `s`.
- Count occurrences; set aside `zeros = occ[0]` and remove 0.
- For each `(num, freq)`:
  - copy `dp` into `stride`, then accumulate `stride[i] += stride[i - num]` for `i` from `num` to `r`.
  - for `i` from `r` down to 1: `dp[i] = stride[i]` if `i < num * (freq + 1)`, else `stride[i] - stride[i - num * (freq + 1)]`.
- Return `(zeros + 1) * sum(dp[l : r + 1]) % (10^9 + 7)`.

```text
dp = [1] + [0] * r
count = frequencies(nums)
zeros = count.pop(0, 0)
for num, freq in count:
    stride = copy(dp)
    for i in num .. r:
        stride[i] += stride[i - num]
    for i in r .. 1:
        if i >= num * (freq + 1):
            dp[i] = stride[i] - stride[i - num * (freq + 1)]
        else:
            dp[i] = stride[i]
return (zeros + 1) * sum(dp[l .. r]) % MOD
```

After processing a value, `dp[s]` counts selections from the values so far, because each old count `dp[s - t*num]` is added exactly once for every allowed multiplicity `t`, and the window bound excludes `t > freq`. The descending loop leaves `dp[0] = 1` untouched - the empty multiset - and because every step is a sum or difference of exact values, intermediate negatives are harmless; the reference reduces modulo only at the end. Zeros are independent of the sum, hence the multiplier.

## Complexity

- **Time:** `O(r * d)` where `d` is the number of distinct non-zero values - two linear passes per value.
- **Space:** `O(r)` for `dp` and `stride`.

## Edge cases

- No value can reach `[l, r]`: the slice sums to 0.
- `l = 0`: the empty multiset (and zero-only variants) counts, via `dp[0]`.
- Zeros present: every reachable sum is multiplied by `occ[0] + 1`.
- `r` larger than the total sum: entries above the total stay 0.
- A value with frequency 1 degenerates to the 0/1 knapsack window of size 2.
- Values greater than `r` never contribute to a counted sum, but are harmless no-ops.
