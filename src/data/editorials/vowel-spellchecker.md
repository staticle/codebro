Given a `wordlist` and a list of `queries`, correct each query by these precedence rules: an exact case-sensitive match wins; otherwise the first word matching case-insensitively; otherwise the first word matching after lowercasing and treating every vowel (`a e i o u`, not `y`) as interchangeable; otherwise return the empty string. Words are at most 7 characters, but there can be 5000 of each, so scanning the whole wordlist per query is the naive trap - and it also makes "first match" easy to get wrong.

## Approach

Build three lookup structures in one pass over the wordlist:

- `exact`: a set of the words as written.
- `low`: a map from the lowercased word to the first wordlist word with that lowercase form.
- `pat`: a map from the "vowel pattern" to the first wordlist word with that pattern, where the pattern is built from the lowercased word by replacing each vowel with `*`.

"First" is essential: insert with `setdefault` (Python) or only when the key is absent (C++), never overwrite.

For each query, try the categories in order:

- If it is in `exact`, echo it unchanged.
- Else lowercase it; if that key is in `low`, return the stored word.
- Else compute its pattern; if that key is in `pat`, return the stored word.
- Else append `""`.

```text
def mask(w):  # w already lowercased
    return join("*" if c in "aeiou" else c for c in w)

exact = set(wordlist)
low = {}
pat = {}
for w in wordlist:
    t = lowercase(w)
    if t not in low: low[t] = w
    p = mask(t)
    if p not in pat: pat[p] = w

answer = []
for q in queries:
    if q in exact:
        answer.append(q)
    else if lowercase(q) in low:
        answer.append(low[lowercase(q)])
    else if mask(lowercase(q)) in pat:
        answer.append(pat[mask(lowercase(q))])
    else:
        answer.append("")
return answer
```

Each query is matched against the same normalized keys that were stored for the wordlist, and the categories are tried in exactly the required precedence order. The maps keep the earliest wordlist entry for a key, so the returned word is the first such match; the exact category returns the query itself, which is the same string as the matched word. If all three lookups miss, no wordlist entry can be a capitalization or vowel match either, so the empty string is correct.

## Complexity

- **Time:** `O((W + Q) * L)` - each word is normalized once per structure, each query is normalized at most twice, `L <= 7`.
- **Space:** `O(W * L)` - the set and the two maps, each holding at most `W` words.

## Edge cases

- Query differs only by case (`YellOw` vs `yellow`): the lowercase map returns the wordlist's spelling.
- The wordlist itself has mixed case (`KiTe`): the pattern map stores the original spelling.
- Several words share a vowel pattern: the first in the wordlist wins.
- `y` is a consonant, so `kyte` does not match `kite`.
- Vowel replacement happens after lowercasing, so uppercase vowels in the wordlist are handled.
- Duplicate wordlist entries: the first occurrence is kept, later ones are ignored.
- No match at all: the result is `""`.
