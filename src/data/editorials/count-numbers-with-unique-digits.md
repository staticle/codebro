Count the integers `x` with `0 <= x < 10^n` and no repeated decimal digit, for `n <= 8`. The naive trap is enumerating up to $10^8$ numbers and checking each, or forgetting that leading zeros are not real digits: 0, 10 and 100 are all valid, and 7 must be counted once as "7", not as "007" with a repeated zero.

## Approach

Digit DP over the `n` digit positions, most significant first, allowing leading-zero padding. Define `dfs(i, mask, lead)` as the number of ways to fill the remaining `i + 1` positions, where `mask` is the set of digits already used in non-padding positions and `lead` says whether everything placed so far is padding.

1. If `i < 0`, one complete number has been formed: return 1.
2. For each digit `j` not in `mask`: if `lead` and `j == 0`, recurse with the same mask and `lead` (the zero stays padding); otherwise recurse with `mask | (1 << j)` and `lead = false`.
3. Sum the results, memoizing on `(i, mask, lead)`.

The answer is `dfs(n - 1, 0, true)`.

```text
def dfs(i, mask, lead):
    if i < 0: return 1
    ans = 0
    for j in 0..9:
        if mask has j: continue
        if lead and j == 0:
            ans += dfs(i - 1, mask, true)
        else:
            ans += dfs(i - 1, mask | (1 << j), false)
    return ans

return dfs(n - 1, 0, true)
```

Every `x < 10^n` corresponds to exactly one `n`-digit string with leading zeros. The DP counts exactly those strings whose non-padding digits are distinct, and that mapping is one-to-one with numbers. The `lead` flag keeps padding zeros out of the mask, so 0 itself is counted once and a number like 10 is not rejected for "repeating" the leading zero. The invariant on `mask` - it holds exactly the digits used in real positions - is what guarantees no digit repeats. The Go reference memoizes only when `!lead`, because the leading state is a single path, while Python caches all three parameters.

## Complexity

- **Time:** `O(n * 10 * 2^10)` - at most `n` positions times 1024 masks (times 2 for the lead flag, which is only ever true on the all-zero path) times 10 digit choices; with `n <= 8` this is tiny.
- **Space:** `O(n * 2^10)` for the memo table, plus `O(n)` recursion depth.

## Edge cases

- `n = 0`: the only number below 1 is 0, so the immediate `i < 0` return gives 1.
- `n = 1`: all ten digits, answer 10.
- `n = 2`: 91 - the 100 numbers below 100 minus the nine repeated pairs 00, 11, ..., 99.
- `n = 8`: handled the same way; beyond 10 digits the count would stop growing because only ten digits exist.
- Numbers with fewer than `n` digits: covered by the leading-zero padding.
