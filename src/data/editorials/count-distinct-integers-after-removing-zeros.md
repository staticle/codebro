For every `x` in `1..n` write down `x` with all decimal zeros deleted, and count distinct results. With `n` up to `10^15`, enumerating is hopeless; the reference runs a digit DP whose hidden key insight is that the results are exactly the zero-free numbers up to `n`.

## The key observation

The result of stripping zeros from `x` is a nonempty string over digits `1..9` (the leading digit of `x` is never zero). Conversely, any zero-free number `w <= n` arises from `x = w` itself, and stripping zeros never lengthens a number, so every result is `<= n`. Hence distinct results are in bijection with zero-free positive integers in `[1, n]`, and the task is one digit-DP count.

## Approach

Count numbers `<= n` with no zero digit and no leading zero via `dfs(pos, zero, lead, lim)`. At each position the digit bound is `s[pos]` while still tight (`lim`), else `9`. Choosing `0` before the number has started keeps `lead` true without poisoning `zero`; a zero after the start sets `zero` permanently; a completion counts only if `not zero and not lead`, which excludes `0` itself.

```text
s = str(n)
dfs(pos, zero, lead, lim):
    if pos == len(s): return 1 if (not zero and not lead) else 0
    up = digit(s[pos]) if lim else 9
    ans = 0
    for j in 0..up:
        nxt_zero = zero or (j == 0 and not lead)
        nxt_lead = lead and j == 0
        nxt_lim = lim and j == up
        ans += dfs(pos + 1, nxt_zero, nxt_lead, nxt_lim)
    return ans
return dfs(0, False, True, True)
```

The invariant: `dfs(pos, zero, lead, lim)` counts completions of the remaining suffixes given the running flags - memoized on the tuple, and the tight flag keeps the prefix from exceeding `n` while the free branches count everything below. Each zero-free number `<= n` has exactly one digit representation, so the DP counts it once.

## Complexity

- **Time:** `O(D * 10)` states per position with `D = len(s) <= 16` - a few thousand operations.
- **Space:** `O(D)` memo entries times the constant flag combinations.

## Edge cases

- `n < 10`: every number is zero-free, answer is `n`.
- `n = 10`: `10` strips to `1`, already counted, so the answer stays `9`.
- Powers of ten and numbers like `100` produce duplicates with their stripped forms - the bijection absorbs this automatically.
- Leading zeros must not disqualify the number, only mark it as not started; `lead` excludes the all-zero value.
- `n = 10^15` exceeds 32-bit ranges; use 64-bit counters.