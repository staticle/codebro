Reorder the words of a sentence by increasing length, keeping the original order among words of equal length, then normalize case: the sentence starts with a capital letter and words are separated by single spaces, so the output must again have exactly one capitalized first word and everything else lowercase. The traps are sorting case-sensitively (an uppercase `K` sorts before lowercase letters in ASCII and would silently change tie behavior), forgetting that the *original* first word loses its capital when it moves into the middle, and rebuilding the string with the wrong spacing.

## Approach

- Split on whitespace into words - this also normalizes any spacing.
- Lowercase the first word before sorting: it may end up anywhere, and only the new first word may stay capitalized.
- Stable-sort the words by length. A stable sort preserves input order among equal lengths, which is exactly the required tie-break.
- Capitalize the new first word.
- Join with single spaces and return.

```text
words = split(text, " ")
words[0] = lowercase(words[0])
stable_sort(words, key = length)
words[0] = capitalize(words[0])
return join(words, " ")
```

The stable sort by length produces precisely the requested order: non-decreasing lengths, and equal-length words in their original relative order because stability never swaps them. Lowercasing the original first word and capitalizing the new first word yields the required case format, since every other word was already lowercase in the input and lowercasing a word cannot change its length, so the sort order is unaffected. Splitting and rejoining with single spaces reproduces the specified sentence format exactly.

## Complexity

- **Time:** $O(L + n \log n)$ for total text length $L$ and $n$ words - splitting and joining are linear, and length comparisons during sorting are $O(1)$.
- **Space:** $O(L)$ for the word list and the result.

## Edge cases

- A single word: lowercased and then capitalized again, returning the original form.
- All words the same length: the stable sort leaves the order unchanged, only case normalization applies.
- The shortest word is the original first word: lowercasing then capitalizing round-trips it.
- Ties that include the original first word: lowercasing does not change its length, so its tie position is preserved.
- `capitalize` must uppercase only the first letter and leave the rest lowercase - the words are already lowercase at that point, so `title()` on the first word is safe.
