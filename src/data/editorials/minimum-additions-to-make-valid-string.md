A valid string is `"abc"` repeated some number of times, and we may insert `a`, `b` or `c` anywhere. With `word` at most 50 characters, even a heavy DP would pass, but the structure is much simpler than edit distance: `word` must be a subsequence of some `"abcabc..."`, so the cheapest repair is to walk that infinite pattern and fill in whatever the word skips. The trap is treating it as a general edit-distance problem against every possible repetition count, or probing insertion positions one by one.

## Approach

Keep a pointer `i` into the repeating pattern, meaning the next letter a valid completion expects. Read `word` left to right: if the character matches the expected letter, consume it and advance; if it does not, the expected letter must be inserted before it, so count one insertion and advance the pattern without consuming the word. Once the word is exhausted, the current triple may still be unfinished - if the last character was `b` one `c` is missing, if it was `a` both `b` and `c` are missing.

```text
pattern = "abc"
ans = 0
i = 0
for ch in word:
    while ch != pattern[i]:
        ans += 1
        i = (i + 1) % 3
    i = (i + 1) % 3
if word.back() == 'b':
    ans += 1
else if word.back() == 'a':
    ans += 2
return ans
```

After each character, the consumed prefix plus the inserted letters forms an exact prefix of a repetition of `abc`, ending just after the last matched letter; `ans` is the number of insertions used. Matching a character whenever it equals the expected one is never worse than inserting first: the expected letter has to appear at this position eventually, and delaying the match can only add letters. On a mismatch the expected letter is forced to be inserted, since `ch` cannot appear at that position in a valid string. The final suffix completion follows from the last consumed letter, and the while loop always terminates because the pattern contains every letter.

## Complexity

- **Time:** `O(n)` for `n = word.length` - each iteration either consumes a character or advances `i`, and `i` advances at most twice per character.
- **Space:** `O(1)`.

## Edge cases

- Already valid (`"abc"`, `"abcabc"`): `0`.
- `"a"`: `2` (`bc` after it); `"b"`: `1` before plus `1` after, total `2`; `"c"`: `2` (`ab` before).
- `"aaa"`: each `a` needs `bc`, total `6`.
- A word ending mid-triple, such as `"abcab"`: one missing `c`.
- Consecutive equal letters and skipped letters are handled by the `while` loop, not just by a single comparison.
- `word` is guaranteed non-empty and uses only `a`, `b`, `c`.
