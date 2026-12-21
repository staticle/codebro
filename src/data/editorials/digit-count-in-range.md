Count how many times digit `d` appears in the decimal representations of all integers in `[low, high]`, counting each position separately - `11` contains two `1`s. With `high` up to \(2 \cdot 10^8\), iterating the range and scanning each number is the naive trap. The standard decomposition is `count(high) - count(low - 1)`, where `count(n)` is computed with a digit DP over the digits of `n`.

## Approach

`count(n)` counts occurrences of `d` in all numbers from `0` to `n` (leading zeros are not part of a number, so they are never counted).

1. Store the digits of `n` least-significant first in `a[1..len]`.
2. `dfs(pos, cnt, lead, limit)` fills positions from `pos` down to `1`, where `cnt` is the number of `d`s placed so far, `lead` says all positions higher than `pos` were leading zeros, and `limit` says the prefix equals `n`'s prefix.
3. If `pos == 0`, return `cnt`.
4. The largest allowed digit is `a[pos]` when `limit` holds, otherwise `9`.
5. For each digit `i` up to that bound: if `i == 0` and `lead`, recurse without changing `cnt` or `lead`; otherwise add `1` to `cnt` when `i == d` and clear `lead`. The new limit is `limit && i == up`.
6. Memoize the result in `dp[pos][cnt]` only when neither `lead` nor `limit` holds, and return `f(high) - f(low - 1)`.

```text
f(n):
    len = 0
    while n > 0:
        len += 1
        a[len] = n % 10
        n //= 10
    return dfs(len, 0, true, true)

dfs(pos, cnt, lead, limit):
    if pos == 0:
        return cnt
    if not lead and not limit and dp[pos][cnt] is known:
        return dp[pos][cnt]
    up = limit ? a[pos] : 9
    ans = 0
    for i in 0..up:
        if i == 0 and lead:
            ans += dfs(pos - 1, cnt, true, limit and i == up)
        else:
            ans += dfs(pos - 1, cnt + (i == d), false, limit and i == up)
    if not lead and not limit:
        dp[pos][cnt] = ans
    return ans

return f(high) - f(low - 1)
```

The recursion enumerates every number from `0` to `n` exactly once as a digit string, with leading zeros suppressed by `lead`; `cnt` records how many positions of the actual number equal `d`, so the leaf values sum to the desired count. The `limit` flag keeps the prefix within `n`'s digits, while `lead` ensures leading zeros are not mistaken for real zeros (important when `d == 0`). Once neither flag is set, the remaining count depends only on `(pos, cnt)`, so memoizing is sound. Subtracting the two prefix counts leaves exactly the occurrences in `[low, high]`.

## Complexity

- **Time:** \(O(L^2 \cdot 10)\) per prefix count, where \(L \le 9\) is the number of digits - at most \(L\) positions times `cnt` up to \(L\), times 10 digit choices.
- **Space:** \(O(L^2)\) for the memo table plus \(O(L)\) recursion depth.

## Edge cases

- `d == 0`: leading zeros are skipped, and the number `0` contributes nothing, which matches the range starting at `1`.
- `low == 1`: `f(0)` returns `0`.
- `low == high`: counts the digit in a single number.
- Repeated digits, e.g. `11` with `d = 1`: counted twice.
- `d` larger than every digit present: returns `0`.
- `n = 0`, reached only through `low - 1` when `low = 1`: `len` is `0` and the recursion returns `0` immediately.
