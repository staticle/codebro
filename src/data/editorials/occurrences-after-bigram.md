Split the text into words and find every place where `first` is immediately followed by `second`; the word immediately after that pair is part of the answer. `text` is at most 1000 characters with single spaces and no leading or trailing spaces, so splitting is unambiguous. The naive trap is searching for the two words independently, or skipping ahead after a match - `first` and `second` have to be adjacent, the third word has to exist, and occurrences can overlap.

## Approach

1. `words = text.split(" ")`.
2. Scan `i` from `0` to `len(words) - 3`. The bound guarantees `words[i + 2]` exists.
3. Whenever `words[i] == first` and `words[i + 1] == second`, append `words[i + 2]`.
4. Return the collected list.

```text
words = split(text, " ")
ans = []
for i in 0 .. len(words) - 3:
    if words[i] == first and words[i + 1] == second:
        ans.append(words[i + 2])
return ans
```

Every occurrence of the pattern `first second third` in the text corresponds to exactly one index `i` - the position of `first` - because words are separated by single spaces and the three words are adjacent. The loop visits every index where a third word exists, so it reports exactly the thirds of all occurrences, in text order. Overlapping occurrences are handled automatically: the scan does not skip ahead after a match, so `"a a a a"` with `first = second = "a"` reports a third word twice, once for each starting index. Matching only adjacent positions also means a `first` followed by something else is ignored.

## Complexity

- **Time:** `O(L)` for splitting plus `O(w)` for the scan, where `L` is the text length and `w` the number of words - linear overall.
- **Space:** `O(L)` for the word array (plus the output).

## Edge cases

- Fewer than three words: the range is empty, returns `[]`.
- The bigram appears at the very end with no third word: not counted, since `i` stops at `len(words) - 3`.
- Overlapping matches such as `"a a a a"`: both thirds are returned.
- `first == second`: works normally, matching adjacent equal words.
- A word equal to `first` whose successor is not `second`: skipped.
