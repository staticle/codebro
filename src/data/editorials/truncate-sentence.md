Given a sentence whose words are separated by exactly one space - no leading or trailing space - and an integer `k` between 1 and the word count, return the first `k` words. The trap is manual index arithmetic for the `k`-th space, which easily drops or adds a space, or a regex that has to special-case the last word. Because the format is so regular, splitting already solves it: every space is a real word boundary and nothing else needs escaping.

## Approach

- Split the sentence on single spaces.
- Keep the first `k` words.
- Join them back with a single space.

```text
words = split(s, ' ')
return join(words[0 : k], ' ')
```

Splitting is exact here: with no leading or trailing spaces and exactly one space between words, `split` returns precisely the words in order, with no empty entries. Taking the first `k` is valid because `k` is guaranteed to be at most the word count. Joining the kept words with single spaces reconstructs the unique prefix of the sentence containing exactly those words. `join` inserts separators only between kept words, so no trailing space appears even when `k` is smaller than the word count - a detail that hand-written truncation often gets wrong.

An equivalent one-pass variant finds the index of the `k`-th space and returns the prefix before it (or the whole string when there is no such space), using `O(1)` extra space. The split-and-join version is preferred for clarity, at the cost of materializing the word list.

## Complexity

- **Time:** `O(n)` - split, slice and join each touch the characters at most once.
- **Space:** `O(n)` - the word list and the result; the one-pass variant would use `O(1)` extra space apart from the output.

## Edge cases

- `k` equals the word count: the sentence is returned unchanged, with no extra space.
- `k = 1`: only the first word, with no trailing space.
- A one-word sentence: always returned whole, for any valid `k = 1`.
- Mixed uppercase and lowercase words are preserved verbatim; no normalisation happens.
- Very long words still fit the `O(n)` bound.
- The input never has double spaces or edge spaces, so no empty-word filtering is needed.
