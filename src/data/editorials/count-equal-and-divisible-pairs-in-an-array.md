You are given an integer array `nums` and an integer `k`, and must count index pairs `i < j` such that `nums[i] == nums[j]` and `i * j` is divisible by `k`. The constraints are tiny - at most 100 elements, values and `k` at most 100 - so there are at most 4950 pairs. The naive trap is over-engineering: factoring `k`, grouping indices by value, or worrying about overflow when `i * j <= 99 * 99 = 9801` fits comfortably even in a 32-bit integer. The direct double loop is the honest solution, and it is what the reference does.

## Approach

Fix the larger index `j` and scan every `i < j`; add one when both conditions hold.

```text
ans = 0
for j from 1 to n-1:
    for i from 0 to j-1:
        if nums[i] == nums[j] and (i * j) % k == 0:
            ans += 1
return ans
```

The invariant is that after the outer iteration for `j`, `ans` equals the number of valid pairs whose second index is at most `j`. The inner loop tests every candidate `i < j` exactly once, so it adds exactly the valid pairs ending at `j`; induction over `j` from the empty count gives the total. Every unordered pair of indices is visited once, in the order `(i, j)` with `i < j`, so nothing is counted twice.

## Complexity

- **Time:** `O(n^2)` - about `n(n-1)/2` pair checks, at most 4950 here.
- **Space:** `O(1)` beyond the input.

A value-grouped version - store the indices of each value and test only pairs inside a group - would cut the work when many values repeat and would matter if `n` were large. Combined with the fact that `i * j % k == 0` depends only on the residues of `i` and `j` modulo `k`, it gives a much faster count. For `n <= 100` it is pure overhead.

## Edge cases

- `k = 1`: divisibility is automatic, so the answer is the sum over values of `count * (count - 1) / 2`.
- All values distinct: returns 0.
- A single element: the loops never run, returns 0.
- `i = 0`: `0 * j = 0` is divisible by any `k`, so a pair starting at index 0 always passes the divisibility test.
- Repeated values with awkward index products, e.g. `[3,1,2,2,2,1,3]` with `k = 2`: returns 4.
- Large `k` (up to 100) changes nothing; the modulus handles it.
