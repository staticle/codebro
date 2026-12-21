Count integers in `[low, high]` that have as many even digits as odd digits and are divisible by `k`. `high` is at most $10^9$, so the range holds a billion candidates and checking each is too slow; `k` is at most 20 and the numbers have at most 10 digits, which is the classic shape for a digit DP. The naive traps are counting leading zeros as even digits and forgetting that the two conditions must hold together. The answer is `F(high) - F(low - 1)`, where `F(X)` counts beautiful numbers in `[0, X]`.

## Approach

Build `X` digit by digit and memoize the state `(pos, mod, diff, lead, limit)`:

- `mod`: the value of the built prefix modulo `k`, updated as `(mod * 10 + d) % k`.
- `diff`: `odd count - even count` offset by 10, starting at 10, so equal counts end at exactly 10.
- `lead`: still inside the leading zeros. Such a zero is skipped entirely, so it neither counts as an even digit nor affects `mod`.
- `limit`: the prefix equals `X` so far, so the next digit is bounded by `X[pos]`; otherwise it can be 9.

At the end of the digits, the number is beautiful iff `mod == 0` and `diff == 10`. Only free states need caching: the Java reference memoizes when `lead` and `limit` are both false, while Python's `@cache` keys on the closure and is cleared between the two evaluations.

```text
F(X):
    s = str(X)
    dfs(pos, mod, diff, lead, limit):
        if pos == len(s):
            return 1 if mod == 0 and diff == 10 else 0
        up = s[pos] if limit else 9
        total = 0
        for d in 0 .. up:
            if d == 0 and lead:
                total += dfs(pos+1, mod, diff, true,  limit and d == up)
            else:
                total += dfs(pos+1, (mod*10 + d) % k,
                            diff + (d is odd ? 1 : -1),
                            false, limit and d == up)
        return total
    return dfs(0, 0, 10, true, true)

answer = F(high) - F(low - 1)
```

Every integer in `[0, X]` corresponds to exactly one zero-padded digit string of length `len(s)`, and the DFS enumerates each string exactly once: `limit` restricts the branch exactly when the prefix still equals `X`. Skipping leading zeros makes `diff` count only the digits of the number itself, and `mod` follows the Horner recurrence, so at the leaf `mod == x % k`. The leaf test accepts exactly the beautiful numbers. Counting is additive over disjoint ranges, hence the final subtraction.

## Complexity

- **Time:** `O(L * k * 21 * 10)` per `F`, with `L <= 10` digits - memoized states times digit branches.
- **Space:** `O(L * k * 21)` memo entries plus `O(L)` recursion depth.

## Edge cases

- `k = 1`: every number is divisible, so only the digit-count condition matters.
- `low = high`: the difference counts the single number or nothing.
- Numbers with an odd number of digits are never beautiful: equal even and odd counts force an even total.
- Single-digit ranges contain no beautiful number, since each needs at least one even and one odd digit.
- `0` satisfies `mod == 0` and `diff == 10` via the all-leading-zero path and is counted in both `F(high)` and `F(low - 1)`; since `low >= 1` it cancels.
- `high = 10^9`: ten digits, handled with `L = 10` and `diff` staying inside `0..20`.
- Leading zeros must not be charged as even digits - the bug the `lead` flag exists to prevent.
