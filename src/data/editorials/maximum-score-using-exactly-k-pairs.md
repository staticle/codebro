You must choose exactly `k` index pairs with both coordinates strictly increasing, score the sum of the products `nums1[i] * nums2[j]`, and maximize the total. The values are signed (down to $-10^6$), so no greedy on magnitudes works: a negative times a negative is gold, and "exactly k" forbids dropping a harmful pair once chosen. With `n, m <= 100` and `k <= min(n, m)`, the reference solution is a three-dimensional DP.

## Approach

Let `f[i][j][t]` be the best score using the prefixes `nums1[0..i)` and `nums2[0..j)` with exactly `t` pairs chosen. Three transitions cover every state: skip `nums1[i-1]` (`f[i-1][j][t]`), skip `nums2[j-1]` (`f[i][j-1][t]`), or pair the last elements of both prefixes: `f[i-1][j-1][t-1] + nums1[i-1] * nums2[j-1]`. The pairing is legal because the previous state used only indices strictly below `i-1` and `j-1`, so appending the pair `(i-1, j-1)` preserves strict increase in both coordinates. Initialize `f[0][0][0] = 0` and everything else to negative infinity; the answer is `f[n][m][k]`.

```text
f = (n+1) x (m+1) x (k+1) array, all -inf
f[0][0][0] = 0
for i in 0..n, j in 0..m, t in 0..k:
    if i > 0: f[i][j][t] = max(f[i][j][t], f[i-1][j][t])
    if j > 0: f[i][j][t] = max(f[i][j][t], f[i][j-1][t])
    if i > 0 and j > 0 and t > 0:
        f[i][j][t] = max(f[i][j][t], f[i-1][j-1][t-1] + nums1[i-1] * nums2[j-1])
return f[n][m][k]
```

Correctness: every valid selection has a last pair; conditioning on which transition consumes the largest indices partitions all selections, and the `t` dimension forces exactly `k` pairs. Every state path corresponds to a legal selection - skips preserve order and a pair appends a strictly larger pair to a smaller one - so `f[n][m][k]` ranges over exactly the legal choices.

## Complexity

- **Time:** $O(n \cdot m \cdot k) \le 10^6$ cells.
- **Space:** $O(n \cdot m \cdot k)$, rollable to $O(m \cdot k)$ over `i`.

## Edge cases

- `k = min(n, m)`: the shorter array is fully consumed; the DP handles it with no special case.
- All-negative inputs force a negative answer, e.g. `[-3,-2]` with `[1,2]` and `k=2` gives $-7$.
- Negative times negative pairs: the DP picks them automatically as positive contributions.
- The `-inf` sentinel: guard the `t > 0` transition, and in typed languages use a large negative constant rather than a float infinity.
- Scores reach $100 \cdot 10^{12} = 10^{14}$, so 64-bit accumulation.
