A positive integer is special when all its digits are distinct. Count the special integers in `[1, n]` for `n` up to `2 * 10^9`. Looping over the interval is hopeless, and the naive counting trap is to count all digit permutations per length and forget the numbers above `n` that share its prefix - the upper bound must be handled digit by digit. A second trap is treating leading zeros as a used digit, which would wrongly reject `10`, `20` or `102`.

## The key observation

Only the digits of `n` matter, and there are at most ten of them. A digit DP over the prefix with state `(position, mask of used digits, started, tight)` captures everything the future needs: `mask` enforces distinctness with 10 bits, `started` distinguishes leading zeros from a real digit `0`, and `tight` keeps the number `<= n`.

## Approach

- Let `s` be the decimal string of `n` and memoize `dfs(i, mask, lead, limit)`.
- If `i == len(s)`, return `1` when `lead` is false and `0` otherwise - this excludes the number zero.
- The next digit may go up to `s[i]` when `limit` holds, otherwise up to 9.
- Skip any digit already in `mask`.
- If `lead` is true and the digit is `0`, stay leading and recurse without marking `0` used.
- Otherwise recurse with the bit set, `lead` false, and `limit and j == up`.

```text
memo = {}

dfs(i, mask, lead, limit):
    if i == len(s):
        return lead ? 0 : 1
    if (i, mask, lead, limit) in memo: return memo[...]
    up = limit ? int(s[i]) : 9
    total = 0
    for j in 0 .. up:
        if mask has bit j: continue
        if lead and j == 0:
            total += dfs(i + 1, mask, true, limit and j == up)
        else:
            total += dfs(i + 1, mask | (1 << j), false, limit and j == up)
    memo[(i, mask, lead, limit)] = total
    return total

return dfs(0, 0, true, true)
```

Every special number in `[1, n]` corresponds to exactly one path: its digits, padded with leading zeros that `lead` strips. `tight` guarantees the value never exceeds `n`, `mask` guarantees distinctness, and the final `lead` check drops zero. Conversely every counted path spells a distinct-digit number in the interval, so the count is exact. Memoization is safe because the number of completions depends only on the state, not on the path that reached it.

## Complexity

- **Time:** `O(D * 2^10 * 10)` where `D <= 10` is the number of digits of `n` - at most a few hundred thousand transitions.
- **Space:** `O(D * 2^10)` memo entries.

## Edge cases

- `n < 10`: every positive number is special, answer `n`.
- `n = 20`: 19, because 11 is excluded.
- `n = 135`: 110.
- Numbers with a repeated digit such as 22 or 114 are rejected by the mask.
- Leading zeros must not consume digit 0: `10` is special, `100` is not (two zeros).
- `n = 2 * 10^9` is the maximum and has ten digits.
- The number 0 is never counted.
