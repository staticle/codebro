Split the string `s` (`|s| <= 10^5`, words separated by single spaces, no leading or trailing spaces) into words, count the vowels in the first word, reverse every following word that has the same vowel count, and return the words joined back with single spaces. The trap is reversing the first word as well - it defines the target count and is never reversed - or comparing each word against something other than the first word's vowel count.

## Approach

The reference splits on spaces, computes the vowel count of `words[0]` once as the target, walks the remaining words, reverses each word whose vowel count matches the target, and joins the list with `" "`.

```text
words = s.split(" ")
target = vowelCount(words[0])
for w in words[1:]:
    if vowelCount(w) == target:
        w = reverse(w)
return " ".join(words)
```

The words are independent: only each word's own vowel count matters, and the reference is always the first word's count. Reversal permutes a word's characters, so a reversed word keeps its vowel count - the rule is well-defined per word and the order of the words is preserved throughout. Because the input has exactly single-space separators with no leading or trailing spaces, splitting on `" "` and joining with `" "` reproduces the input layout exactly for the unchanged words.

## Complexity

- **Time:** `O(|s|)` - every character is scanned a constant number of times, once for counting and once when reversed.
- **Space:** `O(|s|)` for the word list and the output.

## Edge cases

- Single word: there are no following words, so the string is returned unchanged.
- No following word matches the target count, e.g. `"banana healthy"` (3 vs 2 vowels): nothing changes.
- First word with zero vowels: only zero-vowel words get reversed.
- A matching word that is a reversal palindrome, like `"level"`, looks unchanged - that is correct behavior.
- The first word is never reversed even though it trivially matches the target.
- Words of length 1: `"a b e"` with first word `"a"` reverses `"e"` to `"e"`, unchanged in appearance.