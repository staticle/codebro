Split `s` into as many contiguous substrings as possible so that no two substrings start with the same character. A dynamic program over split points is $O(n^2)$ and unnecessary: the answer is exactly the number of distinct characters in `s`, which is what the reference computes directly.

## The key observation

Two directions pin the answer. Upper bound: every piece starts with some character of `s`, and the starting characters are pairwise distinct, so the number of pieces is at most the number of distinct characters. Achievability: cut the string immediately before the first occurrence of each distinct character - position 0 counts as a first occurrence. The pieces then start with exactly those distinct characters, one cut per character, and together cover all of `s`.

## Approach

Count the distinct characters. The Python reference is literally `len(set(s))`; the Java and TypeScript references scan once and increment an answer counter the first time each of the 26 letters is seen.

```text
cnt = array of 26 zeros
ans = 0
for ch in s:
    if cnt[ch] == 0:
        ans += 1
    cnt[ch] += 1
return ans
```

For correctness, the upper-bound argument shows no split can beat the distinct-character count: the pieces' start characters are distinct characters of `s`. The construction realizes it: the cut positions are exactly the first occurrences of the distinct characters, so each cut character appears as a start exactly once, the pieces partition `s` (the first cut is at position 0), and every character lies in exactly one piece. Hence the maximum number of pieces equals the number of distinct characters.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(1)$ - a fixed 26-entry counter; the `set` version also stores at most 26 entries.

## Edge cases

- All characters equal (`"aaaa"`): one cut, answer 1.
- All characters distinct (`"abcd"`): every position starts a piece, answer $n$.
- `n = 1`: answer 1.
- Repeated characters seen late (`"abab"`): only the first occurrences of `a` and `b` are cut points, answer 2.
- The alphabet is fixed at 26 lowercase letters, so the answer never exceeds 26 regardless of $n$.