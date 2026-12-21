For a string of up to 500 characters, find the minimum number of characters to insert anywhere so the result is a palindrome. The naive traps are a greedy two-pointer that drops mismatching ends, or a search over insertion positions - both can miss the optimum. The useful reformulation is that an insertion only ever pairs up a character that was previously unmatched, so the answer is `n` minus the length of the longest palindromic subsequence. The reference computes that optimum directly with an interval DP.

## The key observation

Consider any final palindrome containing the original string as a subsequence. Characters of `s` that are matched with each other in that palindrome form a palindromic subsequence; every other character needs an inserted partner, one insertion each. So minimizing insertions is the same as maximizing the matched palindromic subsequence: `answer = n - LPS(s)`.

## Approach

Memoize `dfs(i, j)` over the interval `s[i..j]`:

- If `i >= j`, the interval has at most one character: `0`.
- If `s[i] == s[j]`, keep both ends and solve `dfs(i + 1, j - 1)`.
- Otherwise at least one end must be dropped (paired with an inserted character), costing one: `1 + min(dfs(i + 1, j), dfs(i, j - 1))`.

```text
memo = {}
dfs(i, j):
    if i >= j: return 0
    if (i, j) in memo: return memo[(i, j)]
    if s[i] == s[j]:
        ans = dfs(i + 1, j - 1)
    else:
        ans = 1 + min(dfs(i + 1, j), dfs(i, j - 1))
    memo[(i, j)] = ans
    return ans
return dfs(0, n - 1)
```

Correctness follows by induction on interval length. If the ends match, there is an optimal palindrome containing both as a pair - pairings can be exchanged so that they are matched without increasing the unmatched count - so reducing to the inner interval is safe. If they differ, they cannot both be matched to each other, so at least one of them is unmatched in any palindromic subsequence; paying one insertion while dropping it covers that case, and the minimum chooses the better side. The base case is trivially optimal, and memoization returns the same exact value for a repeated interval.

## Complexity

- **Time:** `O(n^2)` - there are `O(n^2)` intervals, each solved in `O(1)` from smaller ones.
- **Space:** `O(n^2)` for the memo table, plus `O(n)` recursion depth.

## Edge cases

- One-character string: `0`.
- Already a palindrome: every matching pair reduces, ending at `0`.
- All characters distinct, e.g. `"abcd"`: `n - 1 = 3`.
- All characters equal: `0`.
- `"ab"`: ends differ, `1 + min(0, 0) = 1`.
- Even and odd lengths: the `i >= j` base covers both.
