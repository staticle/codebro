We count pairs `(range, choice)` - a range `[l, r]` and one pick per index, from `nums1` or `nums2` - where the total picked from `nums1` equals the total picked from `nums2`. With `n <= 100` and values up to `100`, enumerating ranges and all `2^len` picks is exponential. The reduction is that only the running difference between the two picked sums matters, and that difference lives in a small window: from `-sum(nums2)` to `+sum(nums1)`.

## Approach

Let `d(i) = (sum picked from nums1) - (sum picked from nums2)` over a range ending at `i`. Define `f[i][j]` as the number of ways to pick for some range `[l, i]` with `d = j - s2`, where `s2 = sum(nums2)` is a fixed offset that makes every difference non-negative in the array. Each row is built as:

- Start a new range at `i`: pick `nums1[i]` (difference `+a`) or `nums2[i]` (difference `-b`), adding one to the corresponding cells.
- Extend a range ending at `i - 1`: picking `a` at `i` means the old difference was `j - a`; picking `b` means it was `j + b`. Add both predecessors, modulo `10^9 + 7`.

The array has `s1 + s2 + 1` columns, exactly the possible differences, and the bounds checks (`j >= a`, `j + b <= s1 + s2`) keep the indexing legal. After filling row `i`, the balanced ranges ending there are `f[i][s2]`, which is added to the answer.

```text
s1 = sum(nums1), s2 = sum(nums2)
f = zeros(n, s1 + s2 + 1)
ans = 0
for i in 0 .. n-1:
    a, b = nums1[i], nums2[i]
    f[i][a + s2] += 1
    f[i][-b + s2] += 1
    if i > 0:
        for j in 0 .. s1+s2:
            if j >= a: f[i][j] += f[i-1][j-a]
            if j + b <= s1 + s2: f[i][j] += f[i-1][j+b]
            f[i][j] %= mod
    ans = (ans + f[i][s2]) % mod
return ans
```

The invariant is that after row `i`, `f[i][j]` counts exactly the selections on ranges `[l, i]` (`l <= i`) whose difference is `j - s2`. The seeds give the two length-one choices, and the extension terms map each selection on `[l, i-1]` to its two possible continuations, so the count is exact by induction. Every balanced range has a unique right endpoint `i` and is added to `ans` exactly once at that row, and each distinct pick sequence contributes separately, even when `nums1[i] == nums2[i]`.

## Complexity

- **Time:** `O(n (s1 + s2))` - at most `100 * 20001` transitions.
- **Space:** `O(n (s1 + s2))` as written; only the previous row is read, so a rolling pair of rows gives `O(s1 + s2)`.

## Edge cases

- Zero values: if `a = 0` (or `b = 0`), the length-one range picking that zero is balanced; if both are zero, both seeds land on the same cell and count two distinct choices.
- No balanced range: answer `0`.
- Counts are reduced modulo `10^9 + 7` at every step.
- The offset `s2` is needed because a range may pick only from `nums2`, giving the most negative difference `-s2`.
- Length-one ranges are counted through the seeds, not the extension loop.
