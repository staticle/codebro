Count permutations of `0..n-1` whose prefix `perm[0..end_i]` has exactly `cnt_i` inversions for every requirement. Here `n <= 300` and `cnt_i <= 400`. Enumerating `n!` permutations is hopeless, and a DP over the full inversion range `n(n-1)/2 ≈ 45000` with a loop over insertion positions is around `4 * 10^9` - the bound on `cnt` is what makes the DP small.

## Approach

Set `req[end] = cnt` (all `end` are unique). A prefix of length 1 can never have an inversion, so if `req[0] > 0` return 0; otherwise set `req[0] = 0`. Let `f[i][j]` be the number of permutations of `{0..i}` with exactly `j` inversions. Build the permutation by inserting the new largest element `i` into a permutation of `{0..i-1}`: placing it so that `k` elements follow creates exactly `k` new inversions, for `0 <= k <= i`. Only `j` up to `m = max(req)` matters, and a state is kept only when it matches a requirement at its index.

```text
req[end] = cnt for each requirement
if req[0] > 0: return 0
req[0] = 0
m = max(req)
f = n rows of (m + 1) zeros
f[0][0] = 1
for i in 1 .. n-1:
    l, r = 0, m
    if req[i] >= 0: l = r = req[i]
    for j in l .. r:
        for k in 0 .. min(i, j):
            f[i][j] = (f[i][j] + f[i-1][j-k]) mod (10^9+7)
return f[n-1][req[n-1]]
```

The invariant is that `f[i][j]` counts exactly the permutations of `{0..i}` with `j` inversions that satisfy every requirement at indices `<= i`. The insertion is a bijection: removing the largest element from a permutation of `{0..i}` recovers the smaller permutation and its position, and the inversion count changes by exactly the number of following elements, so the transition is exact. A prefix that misses its requirement can never be repaired later - appending elements only adds inversions - so discarding those states loses no valid permutation. States above `m` can never return to `m` or below, so trimming there is safe.

## Complexity

- **Time:** `O(n * m * min(n, m))` - `n * m` states, each summing at most `min(i, j) + 1 <= min(n, m) + 1` terms; about 36 million for the limits.
- **Space:** `O(n * m)` for the table (a single row would suffice).

## Edge cases

- `req[0] > 0`: impossible, returns 0.
- All requirements 0: only the increasing permutation, returns 1.
- `n = 2`: `[0,1]` has 0 inversions and `[1,0]` has 1.
- A requirement at `n-1` is guaranteed, so the final index always exists.
- `m` can be 0 when every requirement is 0; the table then has a single column.
- A requirement that no permutation can reach leaves its row at 0, and the answer becomes 0.
