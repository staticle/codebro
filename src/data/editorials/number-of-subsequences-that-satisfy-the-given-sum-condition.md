Count the non-empty subsequences of `nums` whose minimum plus maximum is at most `target`, modulo `10^9 + 7`. With `n` up to `10^5`, enumerating subsequences is hopeless; the constraint that matters is that the min and max depend only on the smallest and largest chosen values, not on order or on which middle elements are picked.

## The key observation

Sort the array. For any chosen subsequence, its minimum is the first chosen index and its maximum the last chosen index. If we fix the minimum at index `i` and cap the maximum at index `j`, where `nums[j] <= target - nums[i]`, every subset of the elements between `i` and `j` can be included freely and the result stays valid.

## Approach

- Sort `nums`.
- Precompute `pow2[t] = 2^t mod 10^9+7` up to `n`.
- For each index `i` with `2 * nums[i] <= target` - otherwise even the singleton `[nums[i]]` is invalid and all later minima are larger, so break:
  - Find `j`, the rightmost index with `nums[j] <= target - nums[i]`, searching from `i + 1` onward (the reference does a binary search and subtracts one).
  - Add `pow2[j - i]`: `i` is forced as the minimum, and any subset of `i+1..j` may be chosen.
- Return the sum modulo `10^9 + 7`.

```text
nums.sort()
pow2[0] = 1
for t in 1..n: pow2[t] = pow2[t-1] * 2 mod 1e9+7

ans = 0
for i, x in enumerate(nums):
    if 2 * x > target: break
    j = largest index with nums[j] <= target - x
    ans = (ans + pow2[j - i]) mod 1e9+7
return ans
```

Every valid non-empty subsequence has exactly one minimum index `i`, so grouping by `i` partitions them with no double counting. For a fixed `i`, the maximum is at most `target - x` exactly when every chosen index is `<= j`, and the number of such choices is the `2^(j-i)` subsets of indices `i+1..j`, including the empty subset (the singleton). The condition `2x <= target` guarantees `j >= i`; once it fails, no subsequence whose minimum is `i` or later can be valid because sorted values only grow. So no valid subsequence is missed and no invalid one is counted.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the scan with binary searches is also `O(n log n)` (or `O(n)` with two pointers).
- **Space:** `O(n)` for the power table.

## Edge cases

- `target < 2 * nums[0]`: the answer is `0`.
- A single element is counted exactly when `2 * x <= target`.
- Duplicates: equal values at different indices are distinct choices and are counted separately.
- All elements valid: the total is `2^n - 1`, which the per-index sum produces.
- Large powers: always reduce modulo `10^9 + 7`.
- The search for `j` runs after `i`; because `2x <= target`, `nums[i]` itself satisfies the bound, so `j >= i`.
