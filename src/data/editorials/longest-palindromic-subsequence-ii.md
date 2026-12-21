Find the longest even-length palindromic subsequence with no two equal adjacent characters, except that the two middle characters may be equal. The naive traps are the ordinary longest-palindromic-subsequence DP, which happily returns odd lengths and strings like `"bbbb"`, and enumerating subsequences, which is exponential. The extra constraint is about neighbouring layers, so it must be tracked while the palindrome is built.

## The key observation

Build the palindrome from the outside in. A good palindrome of length `2L` is `c1 c2 ... cL cL ... c2 c1`, where consecutive layers differ: `c1 != c2`, `c2 != c3`, and so on. The middle pair `cL cL` is allowed to repeat. So when a pair of equal characters is matched as the outermost layer, the next layer inside must avoid that character.

## Approach

Memoize a recursion `dfs(i, j, x)` returning the longest good palindromic subsequence inside `s[i..j]` whose outermost character must differ from `x` (`x` is the character of the enclosing layer, initially none).

1. If `i >= j`, no pair fits: return 0.
2. If `s[i] == s[j]` and `s[i] != x`, match them as a new outer layer: return `2 + dfs(i + 1, j - 1, s[i])`.
3. Otherwise return `max(dfs(i + 1, j, x), dfs(i, j - 1, x))` - drop one endpoint.

```text
memo = {}
dfs(i, j, x):
    if i >= j: return 0
    if s[i] == s[j] and s[i] != x:
        return 2 + dfs(i + 1, j - 1, s[i])
    return max(dfs(i + 1, j, x), dfs(i, j - 1, x))
return dfs(0, len(s) - 1, '')
```

Every returned length is even, because each match contributes 2 and the base is 0, and the middle pair is unconstrained by construction: when only two characters remain, they are matched regardless of equality, since the inner call passes `x` only to layers outside them.

For correctness, consider an optimal good palindrome `P` inside `s[i..j]` respecting `x`. If `P` uses both endpoints as its outer pair, the branch 2 recursion covers it. If `P` misses an endpoint, it lies in one of the two subranges, covered by the max. When `s[i] == s[j] != x`, taking the pair is optimal: if `P`'s outer character differs from `s[i]`, wrapping `P` with `s[i]` would be good and longer, contradicting optimality; if it equals `s[i]`, replacing `P`'s outer pair with the endpoints keeps the same length and the same inner constraint. Hence branch 2 loses nothing.

## Complexity

- **Time:** `O(26 n^2)` - `O(n^2)` ranges times 26 possible `x` values, each state computed in `O(1)`.
- **Space:** `O(26 n^2)` for the memo table (the reference uses `@cache`).

## Edge cases

- No repeated character in `s`: answer 0.
- `s = "aa"`: answer 2, the middle pair may repeat.
- All characters equal, e.g. `"aaaa"`: answer 2, deeper layers are blocked by `x`.
- Odd-length palindromes: impossible by construction, only pairs are added.
- `n == 1`: answer 0.
