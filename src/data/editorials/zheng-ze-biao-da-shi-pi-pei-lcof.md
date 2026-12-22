Implement full-string regular expression matching where `'.'` matches any single character and `'*'` matches zero or more of the character immediately before it. Both `s` and `p` may be empty and contain only lowercase letters, with `.` and `*` allowed in `p`. The naive trap is a greedy scan: `"a*"` can match nothing, `".*"` can match everything, and whether a star should consume another character depends on what comes later, so local decisions need backtracking. Plain backtracking is exponential on patterns such as `"a*a*a*a*b"`; memoizing the `(i, j)` states fixes that.

## The key observation

At a position `(i, j)` (string suffix `s[i:]`, pattern suffix `p[j:]`) there are only two cases. If `p[j + 1]` is `'*'`, the pair `p[j:j+2]` either matches the empty string - skip both and try `(i, j + 2)` - or it matches one character, in which case `s[i]` must equal `p[j]` (or `p[j]` is `'.'`) and we may consume it, staying at `j` so the star can repeat. Otherwise the only option is to consume one character that matches `p[j]` and advance both indices.

## Approach

Write a recursive `dfs(i, j)` with these rules and cache its result per `(i, j)`. Base case: `j >= n` (pattern exhausted) returns `i == m`. Then apply the star or non-star rule above. The Python reference uses `@cache`; the C++ one stores `-1/0/1` in a 2D table. A `true` result is returned as soon as any branch succeeds, so the `or` short-circuits.

```text
dfs(i, j):
    if j >= n: return i == m
    if j + 1 < n and p[j + 1] == '*':
        return dfs(i, j + 2)
            or (i < m and (s[i] == p[j] or p[j] == '.') and dfs(i + 1, j))
    return i < m and (s[i] == p[j] or p[j] == '.') and dfs(i + 1, j + 1)
```

Correctness: `dfs(i, j)` returns exactly whether `s[i:]` matches `p[j:]` completely. If the pattern is empty, only the empty string matches. For a star pair, any match uses the pair zero times (left branch) or at least once: the first character must match `p[j]`, after which the rest is a match of `s[i+1:]` against the same `p[j:]` (right branch) - so the recursion is exhaustive and sound. For a non-star element, exactly one character must be consumed. Every recursive call increases `i + j`, so the recursion terminates, and the memo table makes each state compute once.

## Complexity

- **Time:** $O(mn)$ - at most $(m+1)(n+1)$ states, $O(1)$ work each.
- **Space:** $O(mn)$ for the memo table plus $O(m + n)$ recursion depth.

## Edge cases

- `s = "", p = ""`: base case returns `true`.
- `s = "", p = "a*"`: the star pair is skipped, returns `true`.
- `s = "a", p = ""`: returns `false`.
- `p = ".*"`: matches any string, including the empty one.
- `s = "aa", p = "a"`: returns `false` - the pattern must cover the whole string.
- `s = "aab", p = "c*a*b"`: the leading pair is skipped, then matched, returns `true`.
- `s = "mississippi", p = "mis*is*p*."`: returns `false`.
