Count how many times the digit `1` appears in the decimal representations of the integers from 1 to n, where n can be as large as 2^31 - 1. Counting per number is `O(n log n)` over two billion numbers - the trap. The reference solution instead runs a digit DP over the decimal digits of n, so the work depends on the number of digits, not on n itself.

## Approach

`dfs(pos, cnt, limit)` fills digits from the most significant side down; the digits of n are stored least-significant first in `a`, so `pos` starts at the top index. `cnt` is the number of 1s placed so far, and `limit` says whether the chosen prefix equals n's prefix.

- `up` is `a[pos]` when `limit` holds, otherwise 9.
- Try every digit `i` in `0..up`: the next call adds 1 to `cnt` when `i == 1`, and keeps `limit` only if it held and `i == up`.
- When `pos < 0` all digits are placed, so return `cnt`.
- When `!limit`, cache the result in `f[pos][cnt]`: with a prefix already below n, what remains depends only on the position and the ones counted.

```text
dfs(pos, cnt, limit):
    if pos < 0: return cnt
    if not limit and f[pos][cnt] is cached: return f[pos][cnt]
    up = a[pos] if limit else 9
    total = 0
    for i in 0 .. up:
        total += dfs(pos - 1, cnt + (i == 1), limit and i == up)
    if not limit: f[pos][cnt] = total
    return total
```

The recursion enumerates every fixed-width digit string from `00...0` up to n's digits - one per integer in `0..n`, with leading zeros. Leading zeros are `0`, never `1`, so they do not distort the count, and 0 contributes nothing; the result is therefore the count for `1..n`. `cnt` always equals the number of ones among the digits chosen so far, so at the leaf it is the number of ones in that integer. Caching only when `!limit` is sound because no later digit is constrained once the prefix is below n's prefix.

## Complexity

- **Time:** `O(D^2 · 10)` with `D <= 10` digits - at most `D` positions × `D` possible counts × 10 digit choices.
- **Space:** `O(D^2)` for the memo table, plus `O(D)` recursion.

## Edge cases

- `n = 0`: no digits, returns 0.
- `n = 12` returns 5 (1, 10, 11 twice, 12); `n = 13` returns 6.
- Numbers starting with 1, such as 199: `limit` stops the enumeration from overshooting n.
- `n = 2^31 - 1` has 10 digits; the DP table stays tiny, but the total count exceeds `2^31 - 1`, so typed languages should accumulate in 64 bits.
- Digit 0 never adds to `cnt`; only `i == 1` does.
