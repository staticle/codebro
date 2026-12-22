Count integers in `[l, r]` that contain an even number of even digits, where `0` counts as an even digit. Since `r` can be `10^15`, there are up to a quadrillion candidates: enumeration is impossible. The naive traps are forgetting that `0` is even, treating "0 even digits" as not allowed (it is allowed - 19 is good), and mishandling numbers that are shorter than the upper bound. The structure that saves us is positional: the only thing the suffix needs to know about the prefix is the parity of its even-digit count.

## The key observation

Let `F(x)` count evenly good integers in `[0, x]`; the answer is `F(r) - F(l-1)`. To compute `F(x)`, walk the decimal digits of `x` from the most significant side, tracking (position, parity of even digits so far, whether the prefix is still tight to `x`). Once a digit is chosen below the tight digit, the suffix is free and the same subproblem recurs many times - memoize on those three fields.

## Approach

`dfs(pos, st, tight)` returns the number of completions from `pos` to the end of `s = str(x)`, where `st` is 1 when an odd number of even digits have been placed. The digit cap is `s[pos]` while tight, otherwise 9. Choosing digit `d` toggles `st` exactly when `d` is even, and the next call stays tight only when `tight` holds and `d == cap`. At the end, a completion is accepted when `st == 0`, which the code writes as `st ^ 1`.

```text
F(x):
    s = decimal digits of x
    memo = {}
    dfs(pos, st, tight):
        if pos == len(s): return st ^ 1
        if (pos, st, tight) in memo: return memo[(pos, st, tight)]
        cap = s[pos] if tight else 9
        total = 0
        for d in 0..cap:
            total += dfs(pos + 1, (st + 1 - d % 2) % 2, tight and d == cap)
        memo[(pos, st, tight)] = total
        return total
    return dfs(0, 0, true)

return F(r) - F(l - 1)
```

Every number in `[0, x]` corresponds to exactly one digit string of length `len(s)` (leading zeros allowed) that does not exceed `s`, and the recursion enumerates exactly those strings, toggling parity precisely for even digits. So `F(x)` counts strings of even parity. A leading zero is an even digit and changes an individual number's parity relative to its usual representation, but a complete block of shorter numbers splits exactly half-and-half between the two parities (pair numbers differing only in their last digit), so the block total is unchanged and `F(x)` equals the true number of evenly good integers at most `x`. Subtracting the two prefixes leaves exactly the count in `[l, r]`.

## Complexity

- **Time:** `O(D)` per prefix with `D = len(s) <= 16` - at most `2 * 2 * D` memo states, each trying 10 digits.
- **Space:** `O(D)` for the memo table and recursion.

## Edge cases

- `l = 1`: computes `F(0)`, which is 0 because "0" has odd parity.
- `l = r`: the difference still counts the single value.
- `r = 10^15`: 16 digits; the DP handles it without overflow.
- Digit 0 is even wherever it appears: 20 has two even digits and is good.
- Single-digit numbers: odd digits are good, even digits are not.
- Zero even digits is an even count: 19 is good.
- Inputs are positive, so there is no sign handling.
