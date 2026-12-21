Given an integer array `nums` of length `n`, count indices `i` with `0 <= i < n - 1` such that the sum of `nums[0..i]` is at least the sum of `nums[i+1..n-1]`. Both parts must be non-empty. The naive approach recomputes the right sum for every split, which is `O(n^2)` and far too slow at `n = 10^5`. A subtler trap is assuming the prefix sums are monotone: `nums` may contain negative values, so a split that fails can be followed by one that succeeds, and two-pointer or early-stop logic is invalid.

## The key observation

Let `s` be the total sum and `t` the prefix sum through index `i`. The right part is `s - t`, so the condition is `t >= s - t`, equivalently `2t >= s`. One left-to-right pass maintains `t` and tests each index except the last in constant time.

## Approach

- Compute `s = sum(nums)`.
- Initialize `t = 0` and `ans = 0`.
- For each index `i` from `0` to `n - 2`, add `nums[i]` to `t`.
- If `t >= s - t`, increment `ans`.
- Return `ans`.

```text
s = sum(nums)
t = 0
ans = 0
for i from 0 through n - 2:
    t = t + nums[i]
    if t >= s - t:
        ans = ans + 1
return ans
```

At the start of iteration `i`, `t` equals the sum of the first `i` elements; after the addition it is exactly the left-part sum for the split at `i`. The right-part sum is the total minus that prefix, so the tested inequality is exactly the problem's condition. Every legal split index is visited once, and the loop stops at `n - 2`, guaranteeing a non-empty right part. No monotonicity assumption is made, so negative entries are handled correctly. Sums can be as large as `10^10` in magnitude, which is why the Java and C++ references use 64-bit accumulation.

## Complexity

- **Time:** `O(n)` - one pass over the array after a linear sum.
- **Space:** `O(1)` extra for the scan; the Python reference's `nums[:-1]` slice temporarily uses `O(n)`.

## Edge cases

- `n = 2`: exactly one split is tested.
- All negative numbers: the prefix becomes more negative while the suffix may be less negative; the exact comparison still decides each split.
- Zeros: a prefix equal to the right sum counts, because the condition is `>=`.
- Large positive and negative values mixed together: 64-bit accumulation avoids overflow.
- The last index is deliberately excluded, since the right part would be empty.
- A single huge positive element can make every later split valid even when the suffix contains negatives.
