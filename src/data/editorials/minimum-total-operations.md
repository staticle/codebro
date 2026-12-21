An operation adds any integer `k` to a prefix of the array; find the minimum number of operations that makes every element equal. The magnitudes are a decoy - what matters is where the array changes. One might be tempted to binary search for the final value or to simulate the array, but neither is needed.

## The key observation

Look at the adjacent differences `nums[i] - nums[i - 1]`. An operation on the prefix `[0..p-1]` adds `k` to both sides of exactly one adjacent pair - the boundary at `p` - so it changes exactly one adjacent difference (by `-k`), plus the absolute level `nums[0]`, which is free to move because the target value is arbitrary. Therefore each operation can fix at most one nonzero adjacent difference, and the answer is the number of indices `i >= 1` with `nums[i] != nums[i - 1]`.

## Approach

Count the adjacent pairs that differ. That is the whole algorithm: `sum(x != y for x, y in pairwise(nums))`.

```text
ans = 0
for i in 1..n-1:
    if nums[i] != nums[i - 1]:
        ans += 1
return ans
```

Lower bound: an operation changes only the difference at its boundary (and the global level), so at least one operation is needed for each nonzero adjacent difference. Upper bound: scan from the right, and for each `i >= 1` with `nums[i - 1] != nums[i]` apply the prefix of length `i` with `k = nums[i] - nums[i - 1]`. This makes `nums[i - 1] = nums[i]` and leaves every index `>= i` untouched, so the already-equalized suffix stays valid. After the scan the whole array equals `nums[n - 1]`, using exactly as many operations as there are changes. The bound is tight, so the count is optimal.

## Complexity

- **Time:** `O(n)` - one comparison per adjacent pair.
- **Space:** `O(1)`.

## Edge cases

- Already all equal: 0 operations.
- `n = 1`: no pairs, answer 0.
- Alternating values: every adjacent pair differs, `n - 1` operations.
- Negative values and huge magnitudes: only equality is tested, so they do not matter; `k` can be negative.
- A monotone run such as `[1, 2, 3]`: 2 operations (fix the right boundary first).
