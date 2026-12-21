`code` is a circular array of length `n`. Replace every entry simultaneously: if `k > 0` the i-th entry becomes the sum of the next `k` entries, if `k < 0` the sum of the previous `-k` entries, and if `k == 0` it becomes `0`. Wrapping is circular and `|k| <= n - 1`. With `n <= 100` the intended solution is the direct double loop; the traps are index mistakes (no wrap, negative indices) and, more subtly, writing into `code` while reading it, which violates the "simultaneously" requirement.

## Approach

Allocate `ans` of `n` zeros. If `k == 0`, return it immediately. Otherwise, for each `i`:

- If `k > 0`, sum `code[j % n]` for `j = i + 1 ... i + k`.
- If `k < 0`, sum `code[(j + n) % n]` for `j = i + k ... i - 1`.

```text
n = len(code)
ans = [0] * n
if k == 0: return ans
for i in 0..n-1:
    if k > 0:
        for j in i+1 .. i+k:
            ans[i] += code[j % n]
    else:
        for j in i+k .. i-1:
            ans[i] += code[(j + n) % n]
return ans
```

For `k > 0`, `j` runs over exactly the next `k` indices and `j % n` maps them into `[0, n-1]`, wrapping at the end; because `k <= n - 1`, `j < i + n <= 2n - 1`, so a single modulo suffices. For `k < 0`, the previous `-k` indices are `i + k` through `i - 1`, possibly negative; adding `n` once makes them non-negative because `i + k >= k >= -(n - 1)` and `i - 1 <= n - 2`, so `(j + n) % n` is the right cyclic index. Because `ans` is a separate array, every replacement reads only original values, satisfying simultaneity.

## Complexity

- **Time:** `O(n |k|)` - `n` entries, each summing at most `n - 1` values; at most about `10^4` additions for `n = 100`.
- **Space:** `O(n)` for the answer, with the input untouched.

A sliding window of size `|k|` over the doubled array would give `O(n)`, but with these constraints it is unnecessary complexity.

## Edge cases

- `k = 0`: all zeros, returned before any indexing.
- `k = n - 1`: each entry is the sum of all the others.
- `k = -(n - 1)`: the same window in the opposite direction.
- `n = 1`: the only allowed `k` is `0`.
- Wrap-around at the end for positive `k` and at the start for negative `k`.
- Never mutate `code` - later entries still need the original values.
