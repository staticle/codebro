Count positive integers up to `n` that contain at least one repeated digit. With `n` up to `10^9`, enumerating is hopeless. The standard trick is to count the complement: numbers whose digits are all distinct are easy to count, and the answer is `n - that count`. The traps are the upper bound - freely permuting digits overshoots `n` - and leading zeros, which must not count as repeated digits.

## Approach

Digit DP over the decimal representation `s` of `n`. The state is `(i, mask, lead, limit)`:

- `i`: current position in `s`.
- `mask`: bit set of digits already used.
- `lead`: no non-zero digit has been placed yet (still a prefix of zeros).
- `limit`: the prefix so far equals `s`'s prefix, so the next digit is capped by `s[i]`.

At `i == len(s)`, return `1` if `lead` is false (a positive number with distinct digits) and `0` otherwise (the number 0, outside `[1, n]`). Otherwise `up = s[i]` when limited, else `9`, and for each digit `j` from `0` to `up`:

1. If `lead and j == 0`: recurse with the same mask, still leading, and `limit` false.
2. Else if bit `j` is not in `mask`: recurse with `mask | (1 << j)`, `lead` false, and `limit and j == up`.

Memoize on `(i, mask)` when `!lead && !limit` - those subproblems are independent of the bound. Finally return `n - dfs(...)`.

```text
dfs(i, mask, lead, limit):
    if i == len(s): return lead ? 0 : 1
    if not lead and not limit and memo[i][mask] exists:
        return memo[i][mask]
    up = limit ? digit(s[i]) : 9
    ans = 0
    for j in 0..up:
        if lead and j == 0:
            ans += dfs(i+1, mask, true, false)
        elif not (mask >> j & 1):
            ans += dfs(i+1, mask | 1 << j, false, limit and j == up)
    if not lead and not limit: memo[i][mask] = ans
    return ans

numDupDigitsAtMostN(n):
    s = str(n)
    return n - dfs(0, 0, true, true)
```

Correctness: each DP path is a digit string of the same length as `n`, using every digit at most once by construction, with leading zeros skipped rather than treated as digits, and never exceeding `n` while the prefix is tight. This is a bijection with the positive numbers up to `n` having all-distinct digits. Subtracting from `n` leaves exactly the numbers with a repeat.

## Complexity

- **Time:** `O(L * 2^10 * 10)` with `L <= 10` - about `10^5` transitions.
- **Space:** `O(L * 2^10)` for the memo table, plus recursion depth `L`.

## Edge cases

- `n = 1`: answer `0`.
- `n = 10`: answer `0` - `10` has distinct digits.
- `n = 11`: answer `1`.
- `n = 100`: answer `10` - nine doubles plus `100`.
- `n = 1000`: answer `262`.
- Numbers shorter than `n` are covered by the leading-zero branch.
