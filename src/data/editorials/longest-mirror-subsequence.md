We want the longest subsequence whose first half and second half have equal sums, with the middle element ignored for odd lengths. With $n \le 50$, enumerating subsequences ($2^{50}$) is hopeless, and greedy two-pointer fails because deletions change which halves pair up. The tiny value range saves us: the imbalance between the halves is bounded, so it can be a DP dimension.

## The key observation

Build the subsequence from the outside in. Each chosen pair - an element at `i` for the left half, an element at `j > i` for the right half - contributes `nums[i] - nums[j]` to a running balance. The subsequence is a mirror exactly when the final balance is `0`; a leftover middle element is ignored and contributes nothing. So this is an interval DP over `(start, balance)` maximizing length.

## Approach

- Let `v = max(nums) - min(nums)`. At most `n // 2` pairs exist, each changing the balance by at most `v`, so it fits in `[-m, m]` with `m = (n // 2) * v`, stored at index `balance + m`.
- Process intervals by increasing length. `prev[i][k]` is the best length for the interval starting at `i` of the previous length at balance `k`; `prev2` is the table one length further back.
- Base case, length 1: `prev[i][m] = 1`.
- For length `L`, interval `[i, j]` with `j = i + L - 1` and `delta = nums[i] - nums[j]`:
- Dropping an endpoint: `cur[i][k] = max(prev[i][k], prev[i + 1][k])`.
- Pairing the endpoints alone: `cur[i][delta + m] = max(..., 2)`.
- Pairing them around an inner solution: `cur[i][k] = max(..., prev2[i + 1][k - delta] + 2)`.
- The answer is `prev[0][m]` after the full length.

```text
v = max - min; m = n // 2 * v; w = 2m + 1
prev[i][m] = 1 for all i
prev2 = none
for length in 2..n:
    cur = table of -inf, size (n - length + 1) x w
    for i in 0..n-length:
        j = i + length - 1
        delta = nums[i] - nums[j]
        cur[i][delta + m] = 2
        for k in m - length//2*v .. m + length//2*v:
            cur[i][k] = max(cur[i][k], prev[i][k], prev[i+1][k])
            kk = k - delta
            if length >= 3 and kk in bounds:
                cur[i][k] = max(cur[i][k], prev2[i+1][kk] + 2)
    prev2 = prev; prev = cur
return prev[0][m]
```

Invariant: for an interval of length `L`, `prev[i][k]` is the maximum length of a subsequence that decomposes into nested pairs - left endpoint from the left side, right endpoint from the right side - plus at most one unpaired middle element, with balance `k - m` equal to (sum of left picks) minus (sum of right picks). Such a structure is a mirror subsequence exactly when the balance is 0, and every mirror subsequence decomposes this way from its ends inward. The transitions cover the three endpoint possibilities - ignore `i`, ignore `j`, or pair both - so by induction the table holds the optimum; the length-1 seed guarantees at least 1.

## Complexity

- **Time:** `O(n^3 v)` - `O(n^2 w)` states with constant work each.
- **Space:** `O(n^2 v)` for the two rolling tables.

## Edge cases

- `n = 1` returns 1.
- All values equal: `v = 0`, width 1, every pair balances, answer `n`.
- No pair sums match, as in `[1,2,3]`: 1.
- Negative values need no special case - the offset shifts the balance into range.
