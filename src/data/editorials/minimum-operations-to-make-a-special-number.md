Deleting digits leaves a subsequence of `num`, and the result must be divisible by `25`. With up to 100 digits, trying all subsequences is hopeless. The useful fact is that a number is divisible by 25 exactly when its last two digits are `00`, `25`, `50` or `75` - or when it is the single digit `0`. The reference solution does not case on those endings; it runs a small digit DP over the remainder modulo 25, which handles all of them uniformly.

## The key observation

Reading digits left to right, the remainder modulo 25 is all that matters: `r' = (10r + d) mod 25`. Keeping or deleting each digit is a binary choice, and the state `(index, remainder)` has only `100 * 25` entries, so every choice can be explored with memoization.

## Approach

`dfs(i, r)` returns the minimum deletions needed in the suffix `num[i..]` when the prefix kept so far has remainder `r`. At digit `i`, either delete it - one operation plus `dfs(i+1, r)` - or keep it, paying `dfs(i+1, (10r + d) % 25)`. At the end of the string a remainder of 0 is a special number with no further cost; any other remainder is a dead end, signalled by returning `n`. Deleting everything always reaches remainder 0, so that sentinel is never better than a real answer.

```text
dfs(i, r):
    if i == n: return 0 if r == 0 else n
    if memo[i][r] is set: return memo[i][r]
    best = dfs(i + 1, r) + 1                    # delete num[i]
    best = min(best, dfs(i + 1, (10 * r + d) % 25))   # keep num[i]
    memo[i][r] = best
    return best
return dfs(0, 0)
```

The invariant: `dfs(i, r)` is the minimum deletions over all choices for the suffix, given the remainder `r` of the kept prefix. Both branches at digit `i` enumerate every possibility exactly once, and the base case accepts exactly the remainders that make the kept number divisible by 25. The all-delete branch keeps remainder 0 and costs `n`, so the returned value is never worse than deleting every digit.

## Complexity

- **Time:** `O(n * 25)` states, with constant work per state.
- **Space:** `O(n * 25)` for the memo table (a rolling array of 25 would reduce it).

## Edge cases

- Already special (`"0"`, `"25"`, `"100"`): zero deletions.
- `"10"`: delete the `1`, leaving `"0"`, so the answer is 1.
- A single non-zero digit: delete it to get `0`, answer 1.
- Leading zeros in the kept subsequence are harmless - the value is still read as an integer, and `0` is divisible by 25.
- The empty kept string represents `0`, which is why the answer is always at most `n`.
