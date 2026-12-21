Split `s` into the fewest beautiful pieces - substrings with no leading zero whose binary value is a power of 5 - or report `-1`. A greedy "take the longest power of 5" does not work: a longer piece can leave an unpartitionable suffix, so all cuts must be considered. With `|s| <= 15`, the reference explores every first cut but memoizes each suffix.

## The key observation

A beautiful piece must begin with `1` (no leading zeros) and evaluate to `5^k`. A piece has at most `n` bits, so its value is below $2^n$, and $5^0, 5^1, \dots, 5^n$ already covers every power that can fit - no larger power is representable in `n` bits.

## Approach

Build the set of powers `{1, 5, 25, ...}` with `n + 1` entries. `dfs(i)` returns the minimum number of pieces for the suffix `s[i..]`: if `i == n`, return 0; if `s[i] == '0'`, return infinity, since no piece starting there can be beautiful; otherwise accumulate the value `x` of `s[i..j]` for every `j` and, whenever `x` is a power of 5, consider `1 + dfs(j + 1)`. Memoize per index and return `-1` when the result is infinity.

```text
powers = {5^k for k in 0..n}
dfs(i):
    if i >= n: return 0
    if s[i] == '0': return infinity
    if cached: return cache[i]
    x = 0, ans = infinity
    for j in i..n-1:
        x = 2*x + digit(s[j])
        if x in powers: ans = min(ans, 1 + dfs(j + 1))
    cache[i] = ans
    return ans
answer = dfs(0)
return -1 if answer == infinity else answer
```

`dfs(i)` enumerates the first piece of every possible partition of the suffix: it must be `s[i..j]` for some `j`, and only beautiful pieces are allowed to recurse. Each remainder is solved optimally by the induction hypothesis, so the minimum over all `j` is the optimal number of pieces. Returning infinity exactly when no partition exists, and mapping it to `-1`, is correct. The leading-zero shortcut is sound because a piece starting with `0` can never be beautiful and characters cannot be skipped.

## Complexity

- **Time:** $O(n^2)$ - `n` memoized states, each scanning at most `n` endpoints.
- **Space:** $O(n)$ for the cache and the powers set.

## Edge cases

- `"0"`: returns `-1`; any string starting with `0` does too.
- `"1"`: returns `1` (which is $5^0$).
- All ones, e.g. `"111"`: returns `3`.
- `"1011"`: returns `2` - `"101"` is 5 and `"1"` is 1.
- `"101"`: returns `1`.
- `"10"`: returns `-1` - 2 is not a power of 5 and `"0"` is not beautiful.
- Length 15 keeps every value below $2^{15}$, well inside the collected powers.
