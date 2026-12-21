Concatenate `chunks` into a string `s`, extract the words - maximal runs of lowercase letters and joiner hyphens, where a joiner hyphen is a `-` with a lowercase letter on both sides - and count how often each query appears as a word. Spaces and non-joiner hyphens are separators. Totals are `10^5` on each side; the traps are splitting on every hyphen, and scanning chunks separately instead of joining first, which breaks words that straddle a chunk boundary.

## Approach

Join the chunks once, then scan `s` with two indices. Skip spaces and hyphens. At a letter, extend the word while the current character is not a space and is either a letter or a `-` whose next character is a letter; a `-` followed by a space, another `-`, or the end of the string ends the word just before it. Because a word only ever starts at a letter, every `-` met inside a run has a letter before it, so "next character is a letter" is exactly the joiner condition. Count each extracted word in a hash map, then answer each query with a lookup.

```text
s = join(chunks)
cnt = empty map
i = 0
while i < len(s):
    if s[i] == " " or s[i] == "-":
        i += 1
        continue
    j = i
    while j < len(s) and s[j] != " " \
          and (s[j] != "-" or (j + 1 < len(s) and s[j + 1] not in " -")):
        j += 1
    cnt[s[i:j]] += 1
    i = j
return [cnt.get(q, 0) for q in queries]
```

Correctness comes from maximality: the extension stops exactly at the first character that cannot continue a word, and any word must begin at a letter and cannot contain a space or a non-joiner hyphen, so each scan extracts one maximal word and resumes after it. The scans tile `s` with disjoint words, covering every letter exactly once. Hyphens at the start or end of `s`, or adjacent to another hyphen, are separators by definition, and the scan skips or terminates on them accordingly. The map therefore holds precisely the multiset of words, so a query's answer is its stored count, or 0 when absent.

## Complexity

- **Time:** `O(total chunk length + total query length)` - each character is scanned a constant number of times.
- **Space:** `O(distinct words)` for the map plus the joined string.

## Edge cases

- A word split across chunk boundaries (`"wor"` + `"ld"`) is one word, because chunks are joined before scanning.
- `"a--b"` yields the words `"a"` and `"b"`: neither hyphen is a joiner.
- A hyphen at the very end of `s` terminates the word before it; a leading hyphen is skipped.
- A query that never appears returns 0.
- Queries are guaranteed valid words, so no query can start or end with a hyphen.