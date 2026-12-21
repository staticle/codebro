Given a sentence `s`, reverse the characters of each word while keeping the word order and the whitespace exactly as it was. The length can reach `5 * 10^4`, and the constraints promise single spaces between words with no leading or trailing space. The naive trap is reversing the whole string - that reverses both the letters and the word order - or hand-rolling a two-pointer scan when the language's split/reverse/join primitives already express the transformation exactly.

## Approach

1. Split `s` on the single-space separator into words.
2. Reverse each word's characters individually (`t[::-1]` in Python, `StringBuilder.reverse` in Java, split/reverse/join in JavaScript).
3. Join the reversed words back with one space.

```text
reverseWords(s):
    words = split(s, " ")
    for i in 0..words.length-1:
        words[i] = reverse(words[i])
    return join(words, " ")
```

Splitting on the only separator yields exactly the original words in their original order. Reversing each word applies precisely the required per-word transformation and touches nothing else. Joining with a single space restores the separators, because the input has exactly one space between consecutive words and none at the ends. The output therefore has the same words, in the same order, with the same spacing - only the letters inside each word are reversed.

An in-place variant exists: copy `s` into a mutable character array and use two pointers inside each word, which uses `O(1)` extra space beyond the output. The reference solution instead relies on the split/reverse/join primitives, which are `O(n)` and much shorter.

## Complexity

- **Time:** `O(n)` - splitting, reversing and joining each touch every character a constant number of times.
- **Space:** `O(n)` for the word list and the resulting string.

## Edge cases

- A single word: the whole string is reversed.
- One-character words: unchanged.
- Punctuation and apostrophes are ordinary characters and are reversed too: `"Let's"` becomes `"s'teL"`.
- Capital letters keep their position relative to the word: `"Mr Ding"` becomes `"rM gniD"`.
- Multiple consecutive spaces cannot occur under the constraints; the reference's split relies on that guarantee.
