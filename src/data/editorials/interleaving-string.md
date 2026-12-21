Given three strings `s1`, `s2`, and `s3`, decide whether `s3` is an **interleaving** of `s1` and `s2`: the characters of each string keep their internal order, but the two strings may be alternated freely. Since every character must be used exactly once, a length mismatch `s1.length + s2.length != s3.length` already settles the answer as false.

The naive trap is greedy matching. Taking a character from `s1` whenever it matches the next character of `s3` can consume something needed later, and unwinding that choice is awkward. Plain recursion without memory branches exponentially: whenever both heads match, the search explores both, which on repeated characters is $2^{k}$ paths.

## The key observation

After consuming `i` characters of `s1` and `j` of `s2`, exactly `i + j` characters of `s3` are consumed. So the state is just the pair `(i, j)`; the position in `s3` is `k = i + j`. Different orders that reach the same pair have identical remaining work, so one cached boolean per pair collapses the exponential tree into a grid of at most `(m + 1)(n + 1)` states.

## Approach

1. Reject length mismatches: `m + n != s3.length` means false.
2. Define `dfs(i, j)`: can `s3[i + j:]` be interleaved from `s1[i:]` and `s2[j:]`?
3. If `i >= m` and `j >= n`, all three suffixes are empty - true.
4. If `i < m` and `s1[i] == s3[i + j]` and `dfs(i + 1, j)` succeeds, return true.
5. If `j < n` and `s2[j] == s3[i + j]` and `dfs(i, j + 1)` succeeds, return true.
6. Otherwise return false, memoizing the result for `(i, j)`.

```text
memo = {}
dfs(i, j):
    if i == m and j == n: return true
    if (i, j) in memo: return memo[(i, j)]
    k = i + j
    ok = false
    if i < m and s1[i] == s3[k]: ok = dfs(i + 1, j)
    if not ok and j < n and s2[j] == s3[k]: ok = dfs(i, j + 1)
    memo[(i, j)] = ok
    return ok
return m + n == len(s3) and dfs(0, 0)
```

Claim: `dfs(i, j)` is true exactly when `s3[i+j:]` is an interleaving of the two suffixes. In the base case both suffixes are exhausted, and the length check forces `s3` to be exhausted too, so the empty interleaving works. In the step, the first unused character of `s3` must come from the front of `s1` or the front of `s2`; if neither matches, no interleaving exists, and if one matches, the remainder is exactly the subproblem after consuming it. By induction on `(m - i) + (n - j)`, the recursion explores precisely the feasible decompositions, and the memo only removes repeated work.

## Complexity

- **Time:** `O(mn)` - at most `(m+1)(n+1)` states, each with constant work.
- **Space:** `O(mn)` for the memo plus `O(m+n)` recursion depth. The follow-up (`O(s2.length)` memory) is met by a rolling one-dimensional DP over the shorter string, since each cell depends only on the row below and the cell to its left.

## Edge cases

- Both strings empty: true iff `s3` is empty.
- `s3` shorter or longer than `s1 + s2`: rejected by the length check.
- Repeated characters where both heads match: both branches must be tried; memoization keeps it polynomial.
- One string exhausted: the rest must equal the remaining suffix exactly.
