Using only the allowed digits, count how many positive integers are at most `n`. Since `n` can be $10^9$, enumerating candidates is out: even with 9 digits, there are $9^{10}$ strings of length 10. What matters is that `n` has at most 10 digits, so a digit-by-digit DP over its decimal representation, with a "tight" flag and a "leading zeros" flag, has a tiny state space.

## Approach

Read `s = str(n)` and run `dfs(i, lead, limit)`:

- `i` is the position in `s`; `lead` says all digits so far were leading zeros; `limit` says the prefix equals the prefix of `s`.
- If `i` reaches the end, return `1` only if `lead` is false - we counted a positive integer - else `0`.
- The largest digit allowed here is `s[i]` when `limit`, otherwise `9`.
- For each digit `j` from `0` to that bound: if `j == 0` and `lead`, recurse keeping `lead = 1` (the number has not started); otherwise, if `j` is in the allowed set, recurse with `lead = 0`.
- The `limit` passed down is `limit && j == up`.
- Memoize states with `lead = false` and `limit = false`, as the Java reference does (the Python one caches every state).

```text
dfs(i, lead, limit):
    if i == len(s): return lead ? 0 : 1
    if memo[i] exists and not lead and not limit: return memo[i]
    up = limit ? digit(s[i]) : 9
    ans = 0
    for j in 0..up:
        if j == 0 and lead:
            ans += dfs(i+1, 1, limit and j == up)
        else if j in allowed:
            ans += dfs(i+1, 0, limit and j == up)
    if not lead and not limit: memo[i] = ans
    return ans
return dfs(0, 1, 1)
```

Every number of at most `len(s)` digits corresponds to exactly one zero-padded digit sequence, and the DP walks all of them: `limit` guarantees the value never exceeds `n`, the allowed-set test guarantees only valid digits are used, and `lead` discards the all-zero sequence. The end condition counts each started sequence exactly once, so the total is exactly the number of valid positive integers. Memoization is safe for the `!lead && !limit` states because their continuation is independent of the prefix.

## Complexity

- **Time:** `O(L · 10)` states-times-transitions, with `L <= 10` digits.
- **Space:** `O(L)` for the memo and the recursion.

## Edge cases

- `n` smaller than every allowed digit: the result is `0`.
- Leading zeros are never counted, so `n = 100` with digits `1,3,5,7` gives the one- and two-digit numbers (20 total).
- `0` is never in the digit set per the constraints.
- `n = 10^9` is 10 digits long and still fits the DP.
