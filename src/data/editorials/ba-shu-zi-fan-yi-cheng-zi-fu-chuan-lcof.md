Count how many strings a number can translate into, where each digit maps to a letter (`0 -> a`, ..., `25 -> z`) and the number is read as a decimal string that may be split into one- or two-digit tokens. Since `num < 2^31`, the string has at most 10 digits, so even a plain recursion finishes - but the natural recursion branches twice per position, and the reference memoizes it so each suffix is solved once. The real traps are the token rules: a leading zero is a valid one-digit token (`0 -> a`) but `"06"` is not a valid two-digit token, and two-digit tokens stop at 25.

## Approach

Let `s = str(num)` and `dfs(i)` be the number of translations of the suffix `s[i:]`.

- `i >= n - 1`: at most one digit remains, and every single digit translates, so return 1 (this is the empty suffix or one digit).
- Otherwise the first token is either `s[i]` alone - always legal - contributing `dfs(i + 1)`, or the pair `s[i..i+1]` when it lies in `10..25`, contributing `dfs(i + 2)`.

The reference tests the pair with `s[i] == "1" or (s[i] == "2" and s[i+1] < "6")`, which is exactly `10..25` (a `"2"` followed by a digit at most 5). Results are cached per index.

```text
s = str(num); n = len(s)
dfs(i):
    if i >= n - 1: return 1
    ans = dfs(i + 1)
    if s[i] == "1" or (s[i] == "2" and s[i + 1] < "6"):
        ans += dfs(i + 2)
    return ans
return dfs(0)
```

The invariant is that `dfs(i)` returns the exact number of translations of `s[i:]`. Every translation starts with exactly one token: either the single digit `s[i]` (counted by the first call) or the pair `s[i..i+1]` (counted by the second, when legal). The cases are disjoint by token length and cover all translations, so the sum is exact. Caching is sound because `dfs(i)` depends only on `i` - `s` is fixed.

## Complexity

- **Time:** `O(n)` - `n` states, `O(1)` work each, with `n <= 10`.
- **Space:** `O(n)` for the cache and recursion depth.

## Edge cases

- `num = 0`: one translation (`"a"`).
- Single digit, e.g. `5`: returns 1.
- Internal zeros, e.g. `100`: `1|0|0` and `10|0` - returns 2; `0` is a valid one-digit token but cannot start a pair.
- `25`: the pair is valid, so 2; `26`: not a letter, so 1.
- `12258`: returns 5 - the sample (`bccfi`, `bwfi`, `bczi`, `mcfi`, `mzi`).
- No leading zeros occur because the input is an integer, not a string.
