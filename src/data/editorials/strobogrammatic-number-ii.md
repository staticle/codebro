Given `n`, return every strobogrammatic number of exactly `n` digits, in any order. A strobogrammatic number is unchanged by a 180-degree rotation. With `n <= 14`, the count of valid numbers is large but sparse compared with all `n`-digit numbers, so the naive trap is to enumerate candidates and test each - there are up to `10^14` numbers to sift. The better move is to construct only valid strings, from the inside out.

## Approach

A strobogrammatic string of length at least two is determined by its outer pair and its inner block: the first digit `l`, the last digit `r = rotate(l)`, and a strobogrammatic block of length `u - 2` between them. The valid outer pairs are `11`, `88`, `69`, `96`, plus `00` - but `00` is only allowed when the block is not the whole number, because a number cannot start with zero. The middle of an odd-length number must be `0`, `1` or `8`.

So define `dfs(u)` as all valid blocks of length `u`, with `n` fixed:

```text
dfs(u):
    if u == 0:
        return [""]
    if u == 1:
        return ["0", "1", "8"]
    ans = []
    for v in dfs(u - 2):
        for (l, r) in [("1","1"), ("8","8"), ("6","9"), ("9","6")]:
            ans.append(l + v + r)
        if u != n:
            ans.append("0" + v + "0")
    return ans

return dfs(n)
```

The leading-zero rule is exactly the `u != n` guard: at the outermost level the block is the number's most significant digits, so `0` is forbidden; deeper blocks are interior digits, where `0` is fine.

By induction on `u`: for `u = 0` the empty block is the only option, and for `u = 1` the middle digit must rotate to itself, giving `0`, `1`, `8`. For `u >= 2`, every strobogrammatic block has an outer pair from the list above and an inner strobogrammatic block of length `u - 2`, and the guard excludes exactly the blocks that would put a zero at the front of the final number. The construction emits each such decomposition once, so the list is exactly the set of strobogrammatic numbers of length `n`, with no duplicates - different outer pairs or inner blocks produce different strings.

## Complexity

Let `K` be the number of generated numbers. For even `n`, `K = 4 * 5^(n/2 - 1)`; for odd `n`, `K = 12 * 5^((n-1)/2 - 1)` (with the small cases handled by the bases). Since each string has length `n` and is built by concatenation, the total work is `O(K n)` time and `O(K n)` space for the output, plus `O(n)` recursion depth. `K` grows like `5^(n/2)`, which is tiny for `n <= 14`.

## Edge cases

- `n = 1`: `0`, `1`, `8` - no pairs involved.
- `n = 2`: `11`, `69`, `88`, `96`; `00` is excluded as a leading zero.
- `n = 3`: includes `101`, `609`, `808`, `906`; `010` is excluded.
- Even `n`: no middle digit, so every number is a stack of pairs.
- Odd `n`: the center must be `0`, `1` or `8`, never `6` or `9`.
- The largest case `n = 14` still produces only a few hundred thousand strings.
