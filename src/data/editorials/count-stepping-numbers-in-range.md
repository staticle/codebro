Count integers in `[low, high]` whose adjacent digits all differ by exactly 1, modulo $10^9 + 7$, where `low` and `high` are strings of up to 100 digits. Iterating the range is impossible - up to $10^{100}$ values - and converting to a fixed-width integer overflows, so the intended method is digit DP: compute $F(x)$, the count in $[0, x]$, for `high` and for `low - 1`, then subtract.

## Approach

`dfs(pos, pre, lead, limit)` counts valid completions of a prefix of `num`:

- `pos` - the digit position being chosen.
- `pre` - the previous placed digit, or `-1` if none has been placed.
- `lead` - still emitting leading zeros, so no real digit exists yet.
- `limit` - the prefix so far equals `num`'s prefix, so the next digit is capped by `num[pos]`.

At `pos == len(num)` return `0` if `lead` (the all-zero path, i.e. the number 0) else `1`. Otherwise `up = num[pos]` when `limit`, else 9, and for each `i` in `0..up`:

- If `i == 0` and `lead`, recurse with `lead` still true and `pre` unchanged - a leading zero is not a digit.
- Else if `pre == -1` or `abs(i - pre) == 1`, recurse with `pre = i` and `lead = false`.
- Otherwise skip `i`.

Results are memoized only when `!limit` (the Java and C++ versions cache `f[pos][pre]` when `!lead && !limit`); the Python reference caches on all arguments and clears the cache between the two calls.

`low - 1` must be computed as a decimal string: Python uses its big integers, Java uses `BigInteger`, and C++/Go decrement the digit array with borrow.

```text
F(num):
    dfs(pos, pre, lead, limit):
        if pos == len(num):
            return lead ? 0 : 1
        up = limit ? digit(num[pos]) : 9
        ans = 0
        for i in 0 .. up:
            if i == 0 and lead:
                ans += dfs(pos+1, pre, true, limit and i == up)
            elif pre == -1 or abs(i - pre) == 1:
                ans += dfs(pos+1, i, false, limit and i == up)
        return ans mod MOD
    return dfs(0, -1, true, true)

return (F(high) - F(low - 1) + MOD) mod MOD
```

The invariant is that `dfs` returns exactly the number of suffixes that complete the current prefix into a valid stepping number not exceeding `num`. The `limit` flag enforces the upper bound, and `lead` keeps padding zeros from being compared with the first real digit - without it, `23` padded as `023` would be rejected because $|0 - 2| = 2$. Memoization is sound only when the bound no longer constrains the suffix, hence the `!limit` guard.

## Complexity

- **Time:** `O(L · 10 · 10)` per `F` - $O(L)$ positions, 10 previous digits, 10 transitions, with $L \le 100$.
- **Space:** `O(L · 10)` for the memo table.

## Edge cases

- `low == high` - returns 1 or 0 depending on the single value.
- `low = "1"` - `low - 1` is `"0"`, and $F(0) = 0$ because the all-zero path is excluded by `lead`.
- Single-digit range - 1 through 9 are all stepping.
- Interior zeros - 101 is valid ($|1-0| = |0-1| = 1$).
- 100-digit bounds - string decrement avoids overflow.
- Negative modulo - the `+ MOD` before the final `%` keeps it non-negative.
- The number 0 itself is not counted, since a stepping number has no leading zero.
