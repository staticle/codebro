Count subarrays where the even-to-odd ratio `x / y` is at most `a / b` exactly, with `y > 0`. Now `n <= 10^5` and `a, b <= 10^9`, so the `O(n^2)` sweep of part I is `10^10` steps - the trap - and floating-point comparisons of ratios near `10^18` are unsafe too. The way out is to turn the ratio test into a sign test on a weighted prefix sum.

## The key observation

`x / y <= a / b` is equivalent to `a * y - b * x >= 0` since `y, b > 0`. Assign weight `+a` to every odd element and `-b` to every even one: the weight sum of a subarray is `a * y - b * x`, so validity is just "weight sum >= 0". All-even subarrays have negative sums (`-b * x < 0`), so the `y > 0` requirement is automatic. With prefix weights `s`, a subarray `(p, q]` is valid iff `s[q] >= s[p]` for `p < q` - counting non-inversions.

## Approach

- Build `s[0..n]` where `s[i + 1] = s[i] + a` for odd `nums[i]` and `s[i] - b` for even.
- Coordinate-compress the values of `s` and install a binary indexed tree over the ranks.
- Sweep `q` from left to right: query how many earlier prefix values are `<= s[q]` (each is a valid `p`), add that to the answer, then insert `s[q]`.

```text
s[0] = 0
for i, x in nums:
    s[i + 1] = s[i] + (a if x is odd else -b)
ranks = sorted unique values of s
bit = fenwick tree over ranks
ans = 0
for v in s:
    r = rank of v (1-based)
    ans += bit.query(r)      # earlier prefix values <= v
    bit.update(r, 1)
return ans
```

Each valid subarray corresponds to exactly one pair of prefix indices `p < q` with `s[q] >= s[p]`, and the sweep counts each such pair once - at its right endpoint `q`, against the already-inserted prefix values. Compression preserves order, so the Fenwick query "ranks `<= r`" is precisely "earlier values `<= s[q]`", with ties counted, matching the `>=` in the criterion. The all-even exclusion needs no special case: a zero-odd subarray contributes `-b * x < 0` and fails the sign test on its own.

## Complexity

- **Time:** `O(n log n)` - one compressed BIT query and update per prefix.
- **Space:** `O(n)` for the prefix array, ranks, and tree.

## Edge cases

- All-odd array: every subarray has positive weight sum, answer `n * (n + 1) / 2`.
- All-even array: no valid subarray, answer `0`.
- Ties `s[q] == s[p]`: counted, since the ratio bound is inclusive.
- `a * y` and `b * x` reach `10^14`; keep all arithmetic in 64-bit integers.
- Weight sums can be negative on both sides - compression, not an offset array, keeps ranks correct.