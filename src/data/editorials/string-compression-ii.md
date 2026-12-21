Run-length encode `s` after deleting at most `k` characters, and minimize the encoded length, where a run of `m` equal characters costs `1` if `m = 1` and `1 + digits(m)` otherwise. With `n <= 100`, the naive trap is enumerating deletion subsets - `2^100` - or greedily deleting from the longest runs: deletion can merge two runs of the same letter, and shrinking a run from `10` to `9` saves a whole digit, so local greed is wrong. What works is a DP over "where the next kept run starts" and "how many deletions remain".

## The key observation

Look at the first run of the final compressed string. All its kept characters come from a window `s[i..j]`; every other character in that window is deleted. If the run's letter occurs `maxFreq` times in the window, keeping the most frequent letter minimizes deletions and determines the run's cost `getLength(maxFreq)`. The suffix `s[j+1..]` is an independent subproblem with the remaining budget.

## Approach

1. `getLength(m)`: `1` for `m = 1`, `2` for `m < 10`, `3` for `m < 100`, else `4` (the string is at most 100 long).
2. `dp[i][remain]` = best encoded length of `s[i..]` with `remain` deletions left, initialized to infinity.
3. `compression(i, remain)`: if `remain < 0` return infinity; if `i == n` or `n - i <= remain` return `0`, because everything left can be deleted.
4. Otherwise, for every `j >= i`, extend a frequency table over `s[i..j]`, track `maxFreq`, and try `getLength(maxFreq) + compression(j + 1, remain - (j - i + 1 - maxFreq))`.
5. Memoize and return the best; the answer is `compression(0, k)`.

```text
get_length(m):
    if m == 1: return 1
    if m < 10: return 2
    if m < 100: return 3
    return 4

solve(i, remain):
    if remain < 0: return INF
    if i == n or n - i <= remain: return 0
    if memo[i][remain] is cached: return it
    best = INF
    freq = empty counter
    max_freq = 0
    for j in i..n-1:
        freq[s[j]] += 1
        max_freq = max(max_freq, freq[s[j]])
        cost = get_length(max_freq) + solve(j + 1, remain - (j - i + 1 - max_freq))
        best = min(best, cost)
    memo[i][remain] = best
    return best

return solve(0, k)
```

Why is enumerating windows enough? In an optimal solution, take the first run of the output. Its kept characters form some set of positions; let `j` be the last one. Everything in `s[i..j]` is either kept in this run or deleted - no other run can start before `j + 1` - so the window is exact, the deletions inside it are `(j - i + 1) - kept`, and keeping the most frequent letter is at least as good as any other choice for the same window. The recurrence tries every window, so it includes an optimal one, and induction on `n - i` gives optimality of the memoized answer.

## Complexity

- **Time:** `O(n^2 * k)` - `O(n * k)` states, `O(n)` transitions each.
- **Space:** `O(n * k)` - the memo table, plus `O(n)` recursion.

## Edge cases

- `k = 0`: plain run-length encoding length.
- `k >= n`: everything is deleted; `0`.
- `"aaaaaaaaaaa"` with `k = 0`: `"a11"`, length `3`.
- Digit boundaries: deleting one character from a run of `10` saves a digit.
- `k` may exceed the deletions actually used - the DP allows "at most" by never forcing the budget to be spent.
