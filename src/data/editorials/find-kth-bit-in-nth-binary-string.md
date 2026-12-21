`S_1 = "0"` and `S_i = S_{i-1} + "1" + reverse(invert(S_{i-1}))`, and we want the `k`-th bit of `S_n`. For `n <= 20` the string has up to about a million characters, so building it works but wastes time and memory, and the recursive structure is the point. The naive trap is materializing `S_n` - or recursing without noticing that the right half is a mirrored, inverted copy.

## The key observation

`S_n` has length `2^n - 1`. Its middle, at 1-indexed position `2^(n-1)`, is always `1`; the left half is exactly `S_{n-1}`; the right half is `S_{n-1}` reversed and inverted. So a position in the right half maps to the mirrored position `2^n - k` in `S_{n-1}`, with the bit flipped.

## Approach

Recursive `dfs(n, k)` returning 0 or 1:

- `k == 1`: return 0 - every `S_n` starts with `0`.
- `k` is a power of two: return 1 - position `2^(i-1)` is the middle `1` of `S_i`.
- Let `m = 2^n` (one more than the length). If `2*k < m - 1`, `k` is in the left half: return `dfs(n-1, k)`.
- Otherwise `k` is in the right half: return `dfs(n-1, m-k) ^ 1`.

```text
dfs(n, k):
    if k == 1: return 0
    if k & (k - 1) == 0: return 1
    m = 1 << n
    if 2 * k < m - 1: return dfs(n - 1, k)
    return dfs(n - 1, m - k) ^ 1
return str(dfs(n, k))
```

The conditions partition all positions: `k = 1` is the first bit, powers of two are exactly the middles of the nested strings, and for the rest `2k < 2^n - 1` means `k <= 2^(n-1) - 1` (left half), while the remainder is strictly right of the middle. In the right half the mirror of `k` is `(2^n - 1) + 1 - k = 2^n - k`, and the definition reverses and inverts, so the recursive call plus XOR 1 is exact. Induction on `n` proves the result.

## Complexity

- **Time:** `O(n)` - each call decreases `n` by one.
- **Space:** `O(n)` - the recursion depth.

## Edge cases

- `n = 1, k = 1`: returns `"0"`.
- `k = 1`: always `"0"`.
- `k = 2^(n-1)`: the middle bit, `"1"`.
- `k = 2^n - 1`: the last bit, the mirror of 1 inverted, `"1"`.
- The result is a one-character string, not an integer.
