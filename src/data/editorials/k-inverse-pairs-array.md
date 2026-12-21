Count permutations of `1..n` with exactly `k` inverse pairs, modulo `10^9 + 7`. An inverse pair is `i < j` with `nums[i] > nums[j]`. Both `n` and `k` reach 1000. The naive traps are enumerating permutations (`n!` is astronomical) and writing the natural DP without optimization: `dp[i][j]` over all previous states costs `O(n * k^2)`, about `10^9` transitions at the limit. The structure that saves it is that each transition sums a contiguous window of the previous row, so prefix sums turn the inner loop into `O(1)` per state.

## The key observation

Build permutations of `1..i` from permutations of `1..i-1` by inserting the new largest element `i`. There are `i` insertion positions, and inserting at position `p` counted from the end creates exactly `p` new inverse pairs (each of the `p` smaller elements after it pairs with `i`). Every permutation of `1..i` arises uniquely this way, so

$$dp[i][j] = \sum_{t=\max(0,\,j-(i-1))}^{j} dp[i-1][t]$$

The window has `i` terms and slides with `j` - a perfect fit for prefix sums `s[j] = \sum_{t<j} f[t]`, giving each state as `s[j+1] - s[max(0, j-(i-1))]`.

## Approach

Keep one array `f` for the current row and `s` for its prefix sums:

- Initialize `f[0] = 1` (the empty/single permutation has 0 inversions) and `s` as the prefix sums of `f`.
- For `i` from `1` to `n`: for `j` from `1` to `k`, set `f[j] = (s[j+1] - s[max(0, j-(i-1))]) mod MOD`.
- After the row, rebuild `s[j] = (s[j-1] + f[j-1]) mod MOD` for `j` up to `k+1`.
- Return `f[k]`.

```text
f = [1, 0, ...]          # length k+1
s = prefix sums of f    # s[j] = f[0] + ... + f[j-1]
for i = 1 .. n:
    for j = 1 .. k:
        f[j] = (s[j+1] - s[max(0, j - (i-1))]) mod MOD
    for j = 1 .. k+1:
        s[j] = (s[j-1] + f[j-1]) mod MOD
return f[k]
```

`f[0]` is never rewritten and stays 1, because there is exactly one permutation with zero inversions for every `i`. Reusing `f` in place is safe: the inner loop reads only `s`, which is a snapshot of the previous row, and `s` is rebuilt after all `f` updates. The reference initializes `s` with ones in the typed version, which is already the prefix sum of `[1, 0, ...]`.

The invariant is that at the start of iteration `i`, `f[j] = dp[i-1][j]` and `s` holds its prefix sums. The inner loop applies the recurrence above, and the rebuild restores the prefix-sum invariant for the next iteration. By induction `f[k] = dp[n][k]` at the end. Subtracting modulo can go negative, so the implementation adds `MOD` (or relies on a positive modulo operator) before reducing.

## Complexity

- **Time:** `O(n * k)` - two linear passes per `i`.
- **Space:** `O(k)` - two arrays of length `k + 2` instead of an `n * k` table.

## Edge cases

- `k = 0`: exactly one permutation (sorted), returns `1`.
- `k > n(n-1)/2`: unreachable, the window never covers it, returns `0`.
- `n = 1`: returns `1` for `k = 0` and `0` otherwise.
- `k = 1`: returns `n - 1`, one adjacent swap per position.
- `n = 3, k = 1`: returns `2` (`[1,3,2]` and `[2,1,3]`).
- Maximum window at `i = n`: the lower bound clamps to 0 when `j < i - 1`.
