A string over the first `k` letters is *beautiful* when it contains no palindromic substring of length 2 or more. Given a beautiful `s`, return the smallest beautiful string strictly larger than it, or the empty string if none exists. Length reaches `10^5`, so trying successive strings is hopeless. The subtle trap is the palindrome condition: checking only `s[i] != s[i-1]` misses odd palindromes like `aba`, and it is exactly the center argument that simplifies the check.

## The key observation

A string has no palindromic substring of length at least 2 iff for every `i`, `s[i] != s[i-1]` and `s[i] != s[i-2]`. Every longer palindrome contains a smaller one at its center - even-length ones shrink to a length-2 palindrome, odd-length ones to length 3 - so a string avoiding those two patterns avoids all of them, and the condition is local to a two-character window.

## Approach

To find the next beautiful string, find the rightmost position `i` that can be raised: try each letter `c` in `(s[i], 'a'+k)`, keep it only if it differs from the previous two characters, then fill the suffix greedily left to right with the smallest letter valid against its two predecessors. If no position can be raised, return the empty string. `k >= 4` guarantees the greedy fill never gets stuck: at most two of the `k` letters are forbidden at any position.

```text
cs = list(s)
for i from n-1 down to 0:
    for j from cs[i]+1 to 'a'+k-1:
        c = 'a' + j
        if (i > 0 and cs[i-1] == c) or (i > 1 and cs[i-2] == c): continue
        cs[i] = c
        for l from i+1 to n-1:
            for m from 0 to k-1:
                c = 'a' + m
                if cs[l-1] == c: continue
                if l > 1 and cs[l-2] == c: continue
                cs[l] = c
                break
        return join(cs)
return ""
```

Why rightmost? Any valid answer shares some prefix with `s` and first differs at a position where its letter is larger. If one answer differs first at `i`, an answer that differs first at `j > i` is smaller, because at position `i` it still equals `s[i]` while the other is already larger. So the rightmost raisable position with the smallest valid letter is optimal, and the greedy suffix keeps every later position as small as possible; since only two letters are ever forbidden, `k >= 4` means a valid choice always exists. The result is beautiful by construction, because each written letter is checked against its two predecessors.

## Complexity

- **Time:** `O(n k)` - the search tries at most `k` letters per position, and the suffix is filled once with at most `k` tries per cell.
- **Space:** `O(n)` for the character array.

## Edge cases

- `n = 1`: any larger allowed letter works; `""` if `s[0]` is already the largest.
- No answer (for example `"zzzz"` with `k = 26`): empty string.
- Raising at index `0` or `1`: the predecessor checks are skipped by the guards.
- `k = 4`: the tight case; two forbidden letters still leave two choices.
- The suffix fill runs to the end without backtracking, relying on `k >= 4`.
