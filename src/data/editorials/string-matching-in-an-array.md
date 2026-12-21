Given up to 100 unique lowercase words, each at most 30 characters, return every word that occurs as a substring of another word, in any order.

The size limit is what matters: $100^2 = 10^4$ pairs and at most 30 characters per comparison, so the obvious all-pairs scan is cheap. The naive trap is to compare words for equality - or to hash them - which answers a different question. Every word trivially contains itself, so a pair loop that forgets $i \ne j$ reports all of them; and a word can be contained in several others, so the output must not repeat it.

## Approach

For each word $s = words[i]$, scan the other words and keep $s$ as soon as one of them contains it:

```text
ans = []
for i in 0 .. n-1:
    s = words[i]
    for j in 0 .. n-1:
        if j != i and s is a substring of words[j]:
            ans.append(s)
            break
return ans
```

The `break` matters twice: it stops the inner scan once the word is known to qualify, and it guarantees one copy in the answer even when several words contain it. Since all input words are distinct, two equal candidates cannot occur either.

A word is appended exactly when some *other* word contains it, which is precisely the definition of the requested set; skipping $j = i$ removes the only vacuous match. The order of the output follows the input order, and the statement allows any order.

## Complexity

- Time: $O(n^2 \cdot L^2)$ in the worst case for naive substring search ($n \le 100$, $L \le 30$), or $O(n^2 \cdot L)$ with an efficient matcher.
- Space: $O(1)$ besides the output list.

## Edge cases

- No word is contained in another - return `[]`.
- A single word - `[]`, since only itself matches.
- A word contained in several others - reported once because of the `break`.
- Chains such as `["mass", "as"]` - `"as"` is reported even though `"mass"` is itself short.
- `["leetcode","et","code"]` - both `"et"` and `"code"` qualify.
