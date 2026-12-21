Longest subsequence of `nums` in which every adjacent pair has the same sum modulo 2. Length up to `2 * 10^5`, so an `O(n^2)` DP over last pairs is too slow, and the naive guess "longest all-same-parity subsequence" misses alternating sequences like `[1, 2, 3, 4]`.

## The key observation

Fix the common pair-sum parity `t`. Then consecutive residues must satisfy `r_next = (t - r) mod 2`, so the residues of a valid subsequence alternate between `r` and `t - r`: for `t = 0` all elements share one parity, for `t = 1` parities alternate. Each `(t, first residue)` pair describes one fixed pattern, and a valid subsequence is any subsequence matching one pattern in order.

## Approach

The reference keeps `f[a][b]`, the length of the longest valid subsequence ending in a residue-`a` element whose pair-sum target is `(a + b) mod k` (`k = 2` here). For each element `x` (reduced mod `k`) and each target `j`, the predecessor residue is `y = (j - x + k) mod k`, so the chain can be extended: `f[x][y] = f[y][x] + 1`. Because a chain alternates between `x` and `y`, `f[y][x]` is the same chain viewed from the other end, and it is read before being overwritten (the entries differ unless `x == y`, where the self-read `f[x][x] + 1` is exactly the intended "append another `x`").

```text
k = 2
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

Invariant: after processing a prefix, `f[a][b]` is the maximum length of a valid subsequence in that prefix ending with residue `a` and target `(a + b) mod k`. Appending `x` to a chain with target `j` requires its last residue to be `y = (j - x + k) mod k`, and the candidate `f[y][x] + 1` is stored at `f[x][y]`, whose target is `x + y = j`. Every valid subsequence ends at some element, so the running maximum over all updates is the global optimum.

## Complexity

- **Time:** `O(n k)` - here `O(n)` since `k = 2`.
- **Space:** `O(k^2)` - here a constant `2 x 2` table.

## Edge cases

- All elements the same parity: the `t = 0` chain gives `n`.
- Strictly alternating parities: the `t = 1` chain gives `n`.
- `n = 2`: the two elements always form a valid subsequence, answer `2`.
- Repeated residues extend the `x == y` chain, which counts them all.
- `[1, 2, 3, 4]`: parities `1, 0, 1, 0` alternate, answer `4`.
