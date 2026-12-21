We must decide whether a pattern matches the whole string, where `?` matches exactly one character and `*` matches any sequence, including the empty one. Unlike regular expressions, `*` here is a standalone wildcard, not a quantifier on the previous character, so it can absorb any run of letters by itself. The constraint that matters is the length: both string and pattern can reach 2000, so plain recursion without memoization is the naive trap - a pattern like `*a*a*a*...` creates exponentially many ways to split the string, even though most of them ask the same question.

## Approach

Define `dfs(i, j)` as "does `s[i..]` match `p[j..]`?" and memoize it on `(i, j)`; there are only $(m+1)(n+1)$ distinct questions.

- If `i == len(s)`: the rest of the pattern matches the empty string only if it is empty or starts with `*`, which may match empty: return `j == len(p) or (p[j] == '*' and dfs(i, j+1))`.
- If `j == len(p)`: pattern exhausted but string is not, so return `false`.
- If `p[j] == '*'`: try the three possibilities - the star consumes one character and stays (`dfs(i+1, j)`), consumes one character and is done (`dfs(i+1, j+1)`), or consumes nothing (`dfs(i, j+1)`). The middle call is subsumed by the first followed by the third, but it is harmless.
- Otherwise: `(p[j] == '?' or s[i] == p[j]) and dfs(i+1, j+1)`.

```text
dfs(i, j):
    if i == len(s):
        return j == len(p) or (p[j] == '*' and dfs(i, j+1))
    if j == len(p):
        return false
    if memo[i][j] is set: return it
    if p[j] == '*':
        r = dfs(i+1, j) or dfs(i+1, j+1) or dfs(i, j+1)
    else:
        r = (p[j] == '?' or s[i] == p[j]) and dfs(i+1, j+1)
    memo[i][j] = r
    return r
return dfs(0, 0)
```

Correctness follows by induction on the remaining lengths. The base cases are exact: an empty string matches only a pattern that is empty or all stars, and a non-empty string never matches an empty pattern. In the star case, whatever the star matches is empty, one character, or more than one - every choice is a branch, with the "more" case represented by consuming one character and keeping the star. In the literal case the first characters must match and so must the remainders. Memoization only caches answers to these exact questions, so it cannot change the result.

## Complexity

- **Time:** $O(mn)$ - each state is computed once with $O(1)$ work.
- **Space:** $O(mn)$ for the memo table, plus $O(m+n)$ recursion depth.

## Edge cases

- Both empty: `true`.
- Empty string and pattern `"*"` or `"***"`: `true`, via the empty-star branch.
- Pattern without stars longer than the string: `false`.
- Trailing stars, e.g. `s = "abc", p = "ab*"`: the star absorbs the rest.
- A `?` at the end of the pattern matching the last character exactly.
- Consecutive stars: each can match empty, so they collapse naturally.
