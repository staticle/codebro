Count the numbers in `[a, b]` whose decimal digits are all distinct. Since `b <= 1000`, a brute-force digit check per number would pass easily, but the reference solution is a digit DP - the general technique for "count numbers up to N with a digit property", and the one that stays correct if the bound grows. The traps are the boundary (an inclusive range means count up to `b` minus count up to `a-1`), the number zero (its digits are trivially distinct, but it is not in the range), and leading zeros (they are padding, not digits, and must not mark `0` as used).

## Approach

Let `f(N)` be the count in `[1, N]`; the answer is `f(b) - f(a-1)`. Walk the decimal digits of `N` with state `(pos, mask, limit)`: `mask` is the bit set of digits already used, `limit` says the prefix equals `N`'s prefix. At `pos`, the next digit is capped by `up = limit ? digit[pos] : 9`. Skip digits already in `mask`; the next mask stays 0 for a leading zero, otherwise adds the digit. When all positions are consumed, count the number if `mask != 0` (positive numbers only). Memoize only `limit = false` states, keyed by `(pos, mask)`, because limited states depend on `N` and occur once each.

```text
f(N):
    if N <= 0: return 0
    num = digits of N
    memo = {}
    dfs(pos, mask, limit):
        if pos == len(num): return 1 if mask != 0 else 0
        if not limit and (pos, mask) in memo: return memo[(pos, mask)]
        up = limit ? num[pos] : 9
        total = 0
        for d in 0 .. up:
            if mask has d: continue
            nxt = (mask == 0 and d == 0) ? 0 : mask | (1 << d)
            total += dfs(pos+1, nxt, limit and d == up)
        if not limit: memo[(pos, mask)] = total
        return total
    return dfs(0, 0, true)
return f(b) - f(a-1)
```

Invariant: `dfs(pos, mask, limit)` returns the number of digit strings for the remaining positions that extend the current prefix, use no digit twice (including against `mask`), and stay at most `N` when `limit` holds. Every number in `[1, N]` is represented exactly once, padded to `len(num)` digits with leading zeros; the mask construction makes repeated digits impossible, and the final `mask != 0` test drops only the all-zero string. Subtracting the two prefix counts leaves exactly `[a, b]`.

## Complexity

- **Time:** `O(log N * 2^10 * 10)` per call - at most `len * 1024` memo states, each trying 10 digits; two calls.
- **Space:** `O(log N * 2^10)` for the memo table.

## Edge cases

- `a = 1`: `f(0) = 0`, so the answer is just `f(b)`.
- `b = 1000`: 1000 is excluded (three zeros), while 987 is counted.
- 11, 100 and 101 are excluded; 10 and 102 are kept.
- Single-digit numbers: all of 1..9 qualify.
- `a = b`: the result is 0 or 1 depending on that number's digits.
- The memo is cleared between the two calls, since each call has a different `N`.
