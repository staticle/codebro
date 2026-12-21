We must count pairs of arrays `(arr1, arr2)` with `arr1` non-decreasing, `arr2` non-increasing, both non-negative, and `arr1[i] + arr2[i] = nums[i]`. `n` is up to 2000 and each `nums[i]` is at most 50. Enumerating `arr1` choices per position is exponential, and a DP over both arrays is wasteful: `arr2` is completely determined by `arr1` and `nums`.

## The key observation

Set `arr1[i] = j`; then `arr2[i] = nums[i] - j`, and `j` must lie in `[0, nums[i]]`. The two monotonicity conditions become constraints on consecutive choices: `arr1[i-1] <= j`, and `arr2[i-1] >= arr2[i]`, which rewrites as `nums[i-1] - arr1[i-1] >= nums[i] - j`, i.e. `arr1[i-1] <= j + nums[i-1] - nums[i]`. Both are upper bounds on the previous value, so the admissible predecessors form a prefix.

## Approach

Let `f[i][j]` be the number of valid pairs for the prefix `0..i` with `arr1[i] = j`. The base is `f[0][j] = 1` for `0 <= j <= nums[0]`. For `i >= 1`, `f[i][j]` is the sum of `f[i-1][k]` over `0 <= k <= min(j, j + nums[i-1] - nums[i])`, for `j` from 0 to `nums[i]`; when the bound is negative there is no valid predecessor and the entry stays 0. Prefix sums of the previous row make each entry `O(1)`, so the whole table costs `O(n * max(nums))`. The answer is the sum of the last row over `j <= nums[n-1]`.

```text
m = max(nums)
f[0][j] = 1 for 0 <= j <= nums[0], else 0
for i in 1..n-1:
    s = prefix sums of f[i-1]   # s[k] = sum(f[i-1][0..k])
    for j in 0..nums[i]:
        k = min(j, j + nums[i-1] - nums[i])
        if k >= 0:
            f[i][j] = s[k] % MOD
return sum(f[n-1][0..nums[n-1]]) % MOD
```

Invariant: `f[i][j]` counts exactly the monotonic pairs on `0..i` with `arr1[i] = j`. A pair extending a prefix choice `k = arr1[i-1]` is valid iff `k <= j` and `k <= j + nums[i-1] - nums[i]`, which are precisely the two conditions above, so summing over `k` up to their minimum counts every valid extension once and no invalid one. The prefix sum evaluates exactly that sum. The base row covers every legal value of `arr1[0]`, and the final sum ranges over every legal last value, so it is the total.

## Complexity

- **Time:** `O(n * m)` where `m = max(nums) <= 50` - one prefix sum and one transition per state.
- **Space:** `O(n * m)` for the table, reducible to `O(m)` by keeping only the previous row.

## Edge cases

- `n = 1`: the answer is `nums[0] + 1`, one pair per legal `arr1[0]`.
- Steeply decreasing `nums`, like `[50, 1]`: the `arr2` bound is loose, so the value cap binds.
- Steeply increasing `nums`, like `[1, 50]`: small `j` at `i = 1` has `k < 0` and no predecessor.
- All values equal to `v`: the count is the number of non-decreasing sequences, `C(v + n, n)`.
- Reduce modulo 1e9+7 after every addition; prefix sums overflow 32-bit before reduction.
