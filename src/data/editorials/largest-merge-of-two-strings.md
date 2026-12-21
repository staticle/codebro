Merge two strings by repeatedly taking the first character of either, maximizing the result lexicographically. The lengths are at most 3000, so quadratic comparison work fits comfortably. The naive trap is comparing only the next characters: with `word1 = "ab"` and `word2 = "a"` both next characters are `a`, but taking from `"ab"` gives `"aba"` while taking from `"a"` gives `"aab"`. Ties must be broken by the rest of the string, not by a fixed side.

## Approach

Two pointers `i` and `j` into `word1` and `word2`. While both remain, compare the remaining suffixes `word1[i:]` and `word2[j:]` and take the character from the lexicographically larger suffix. When one string is exhausted, append the rest of the other.

```text
i = 0
j = 0
out = []
while i < len(word1) and j < len(word2):
    if word1[i:] > word2[j:]:
        out.append(word1[i]); i += 1
    else:
        out.append(word2[j]); j += 1
out.append(word1[i:])
out.append(word2[j:])
return join(out)
```

Exchange argument: suppose `A = word1[i:]` is larger than `B = word2[j:]`, but a merge takes `B[0]` first. The first character of `A` is emitted at some later position; move that choice to the front while keeping all other choices in order. This is still a valid merge - the same characters are emitted, each choice consuming one character of its own string - and the moved version is at least as large: the two words agree up to the moved character, and at the first position where `A` and `B` differ the front-loaded version has `A`'s character, the larger one by assumption. Repeating the exchange turns any merge into the greedy one without decreasing it, so greedy is optimal. When the suffixes are equal either choice is equally good, which is why the `else` branch is safe.

## Complexity

- **Time:** $O((m+n)^2)$ - there are `m+n` steps, each comparing suffixes of length up to `m+n`.
- **Space:** $O(m+n)$ - the output, plus the temporary suffix copies made by the comparison (in Python and Java the substrings are materialized).

## Edge cases

- Equal suffixes: either side is optimal; the reference falls through to `word2`.
- One string exhausted: the remainder is appended unchanged.
- All characters equal: every interleaving gives the same string.
- A tie on the first character but not on the rest (`"ab"` vs `"a"`): the suffix comparison handles it, a first-character comparison does not.
- Single-character strings: the larger character goes first, then the other.
