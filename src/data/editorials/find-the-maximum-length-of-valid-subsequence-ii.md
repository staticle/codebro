Same task as the parity version, but with a general modulus `k`: find the longest subsequence whose adjacent pair sums are all congruent mod `k`. Here `n <= 1000` and `k <= 1000`, so an `O(n k)` DP is comfortable, while an `O(n^2)` DP over last pairs fits but ignores the structure - and any approach that stores whole residue sequences does not.

## The key observation

Fix the common residue `t`. Then `r_next = (t - r) mod k`, so residues alternate between `r` and `t - r` (when `2r == t mod k` they are the same value and the chain is constant). A valid subsequence is exactly a subsequence following one such two-value pattern. Therefore a state only needs the last residue and the target.

## Approach

Let `f[a][b]` be the longest valid subsequence ending in a residue-`a` element with target `(a + b) mod k`. For each element `x % k` and each target `j`, the needed predecessor is `y = (j - x + k) % k`; then `f[x][y] = f[y][x] + 1`. The table is `k x k` and each element performs `k` updates.

```text
f = k x k zeros
ans = 0
for x in nums:
    x %= k
    for j in 0 .. k - 1:
        y = (j - x + k) % k
        f[x][y] = f[y][x] + 1
        ans = max(ans, f[x][y])
return ans
```

Invariant: after a prefix, `f[a][b]` is the maximum length of a valid subsequence in it ending with residue `a` and target `(a + b) mod k`. Appending `x` to a target-`j` chain requires last residue `y = (j - x + k) mod k`; the candidate `f[y][x] + 1` lands in `f[x][y]`, whose target is `x + y ≡ j`. The read happens before the write, and the rows differ unless `x == y`, where the self-read deliberately counts one more copy of the same residue. Every valid subsequence ends somewhere, so the maximum update is the answer.

## Complexity

- **Time:** `O(n k)` - `k` updates per element.
- **Space:** `O(k^2)` for the table.

## Edge cases

- `k = 1`: every pair sum is `0`, answer `n`.
- `n = 2`: answer `2`.
- `x == y` (i.e. `2x ≡ j`): repeated equal residues all extend one chain.
- `k` larger than every value: residues are the values themselves.
- `[1, 4, 2, 3, 1, 4]` with `k = 3`: four elements have residue `1`, giving `4`.
