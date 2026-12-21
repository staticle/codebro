Given an array `nums` whose length is divisible by `3`, repeatedly remove triples of elements and score each triple by its median; maximize the total of the medians over the `n/3` triples. The tempting greedy — take the largest `n/3` elements as medians — is impossible: every median needs two larger partners inside its own triple, so the very top elements cannot all be medians. Choosing which indices become medians is the whole problem.

## The key observation

Sort ascending and let `m = n/3`. The `k`-th largest median `M_k` satisfies `M_k <= sorted[n - 2k]`: its triple contains the median itself plus at least one element with value at least it, and the `k` triples witnessing the top `k` medians are disjoint, forcing at least `2k` elements at or above `M_k`. Summing these per-position bounds gives exactly `sorted[n-2] + sorted[n-4] + ... + sorted[m]` — the elements at indices `m, m+2, m+4, ..., n-2`, which is precisely the slice `[n/3 :: 2]` the reference sums.

## Approach

- Sort `nums` in non-decreasing order.
- Sum the elements at indices `n/3, n/3 + 2, n/3 + 4, ...` up to `n - 2`.

```text
sort(nums)
ans = 0
for i = n/3; i < n; i += 2:
    ans += nums[i]
return ans
```

The bound is achievable, which completes the correctness argument. For `j = 0..m-1` form the triple `{sorted[j], sorted[m + 2j], sorted[m + 2j + 1]}`. Its middle element is exactly the chosen median `sorted[m + 2j]`, since `j < m <= m + 2j < m + 2j + 1` keeps the indices (and, after sorting, the values) in order. Across `j = 0..m-1` these triples use each index exactly once: the low partners are indices `0..m-1`, the medians are `m, m+2, ..., n-2`, and the high partners are `m+1, m+3, ..., n-1`. So a legal grouping realizes the summed bound term by term, and no grouping can beat the bound. The sum reaches `(n/3) · 10^9 ≈ 1.7·10^14` for `n = 5·10^5`, so the references accumulate in 64-bit (`long long` in C++ and Java); a 32-bit accumulator would overflow.

## Complexity

- **Time:** `O(n log n)` — the sort dominates; the summation pass is linear.
- **Space:** `O(1)` extra beyond the in-place sort; `n` up to `5·10^5`.

## Edge cases

- `n = 3`: the only index is `1`, the true median of the single triple.
- Duplicates: the bound uses `<=`, so equal values change nothing; any arrangement attaining the bound works.
- All elements equal: every grouping scores `m · value`, matching the formula.
- Stepping by `1` instead of `2` after `n/3` would sum indices that cannot all be medians — two adjacent chosen elements leave no room for disjoint high partners.
- Values up to `10^9` with `n/3` medians: 64-bit accumulation is required, not optional.