The string is made of words and spaces, and only the last word matters. Two details decide the solution: trailing spaces must be ignored (the last word is not the empty string after them), and a word is a maximal run of non-space characters, so internal runs of spaces are irrelevant. The naive trap is `s.split(' ')` and taking the last piece: with a trailing space that piece is `""`, and multiple spaces produce empty strings, so the answer becomes wrong unless every empty piece is filtered. A front-to-back scan that keeps the current word length also works, but it must remember the last non-zero length, which is extra state for no benefit.

## Approach

Scan from the right, because the last word is the first thing encountered:

- Start `i` at the final character and move left while `s[i]` is a space. Now `i` is the last character of the last word (the constraints guarantee at least one word, so the scan stops before running off the string).
- Set `j = i` and move left while `j` is in bounds and `s[j]` is not a space. When the loop stops, `j` is either the space just before the word or `-1`.
- The word occupies indices `j + 1` through `i` inclusive, so its length is `i - j`.

```text
i = len(s) - 1
while i >= 0 and s[i] == ' ':
    i -= 1

j = i
while j >= 0 and s[j] != ' ':
    j -= 1

return i - j
```

No substring is ever created; the two indices do all the work.

The first loop leaves `i` on the last non-space character: everything to its right is a suffix of spaces, and by definition the last word ends there. The second loop walks over exactly the maximal non-space run ending at `i`, stopping one position before it starts. Hence `i - j` counts precisely the characters of that run - the length of the last word - and nothing else. Leading and internal spaces never enter the count because the scan starts from the end and stops at the first gap.

## Complexity

- **Time:** `O(n)` - each character is visited at most once by the two loops combined (the suffix of spaces, then the final word).
- **Space:** `O(1)` - two indices, no substrings or split list.

## Edge cases

- `"Hello World"`: returns `5`.
- `"   fly me   to   the moon  "`: trailing spaces are skipped, returns `4`.
- `"a"`: `i` stays at `0`, `j` becomes `-1`, returns `1`.
- `"a "`: the trailing space is skipped first, returns `1`.
- `"  a  b"`: returns `1`, the last word only.
- `"day"`: no spaces at all, returns `3`.
