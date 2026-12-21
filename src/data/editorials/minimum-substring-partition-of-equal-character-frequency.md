Partition `s` into the fewest balanced substrings, where balanced means every character that appears has the same count. With `n` up to 1000, enumerating partitions is exponential, and even checking balancedness by sorting each candidate substring would be `O(n^3 log n)`. The way out is dynamic programming over suffixes, combined with an incremental balancedness test that costs `O(1)` per extension.

## Approach

Let `dfs(i)` be the minimum number of pieces for the suffix `s[i:]`, memoized. For a fixed start `i`, extend the end `j` and maintain two counters:

- `cnt[c]` - occurrences of `c` in `s[i..j]`.
- `freq[v]` - how many distinct characters currently have count `v` (only positive counts are stored; an entry is removed when it drops to zero).

When `s[j]` is added, if its old count was `v > 0`, decrement `freq[v]` (and delete it if zero); then increment `cnt[c]` and `freq[new count]`. The substring is balanced exactly when `freq` has a single entry - every present character shares one count. For each balanced end, relax `dfs(i) = min(dfs(i), 1 + dfs(j + 1))`. Start the best at `n - i`, the all-singletons partition.

```text
memo = empty map
dfs(i):
    if i == n: return 0
    if i in memo: return memo[i]

    cnt = empty map
    freq = empty map
    ans = n - i

    for j in i .. n-1:
        c = s[j]
        if cnt[c] > 0:
            freq[cnt[c]] -= 1
            if freq[cnt[c]] == 0:
                remove cnt[c] from freq
        cnt[c] += 1
        freq[cnt[c]] += 1

        if len(freq) == 1:
            ans = min(ans, 1 + dfs(j + 1))

    memo[i] = ans
    return ans

return dfs(0)
```

The invariant is that `freq[v]` always equals the number of distinct characters whose count in `s[i..j]` is exactly `v`, with zero entries removed - so `len(freq) == 1` holds exactly when the current substring is balanced. `dfs(i)` tries every balanced first piece and then an optimal remainder, by induction on the suffix (memoization does not change the values), so it returns the true minimum for `s[i:]`. A single character is always balanced, so `ans` is always relaxed at least once.

## Complexity

- **Time:** `O(n^2)` - `n` memoized states, each extending over at most `n` ends with `O(1)` map updates over a 26-letter alphabet.
- **Space:** `O(n)` for the memo table and the recursion depth, plus `O(26)` per active frame's counters.

## Edge cases

- Length 1: one piece.
- All the same character, e.g. `"aaaa"`: balanced as a whole, answer `1`.
- `"ab"`: `"ab"` is balanced, answer `1`; `"abb"` is not, answer `2` (`"a"`, `"bb"`).
- Answer is never more than `n`, since single characters are balanced.
- `"fabccddg"` gives `3`, `"abababaccddb"` gives `2`.
