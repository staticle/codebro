Each word is encoded by concatenating the Morse code of its letters, and we need the number of distinct encodings among at most 100 words of at most 12 letters. The trap is not performance - comparing the words themselves is wrong, because different words can share a transformation: `"gin"` and `"zen"` both encode to `"--...-."`. The thing to deduplicate is the encoded string, not the word. The input is tiny, so the only real decision is what to key on.

## Approach

- Hard-code the 26 Morse codes in alphabet order, indexed by `c - 'a'`.
- For every word, concatenate the code of each character.
- Insert the result into a set.
- Return the set's size.

```text
codes = [".-", "-...", "-.-.", ..., "--.."]      # indexed by letter
seen = set()
for word in words:
    t = ""
    for c in word:
        t += codes[c - 'a']
    seen.add(t)
return len(seen)
```

The transformation is a pure function of the word, so two words are counted together exactly when their concatenations are equal. A set keeps one copy of each distinct concatenation, hence its cardinality is the number of different transformations. Nothing else can collide: equal strings are equal transformations by definition. The encoding is built left to right and concatenation is associative, so the order in which letters are processed does not matter; each code lookup only depends on the letter itself.

## Complexity

- **Time:** `O(L)` where `L` is the total number of letters (at most 1200) - each letter appends one code, and hashing a built string is linear in its length.
- **Space:** `O(L)` for the stored transformations in the worst case, all distinct.

## Edge cases

- One word: answer `1`.
- All words identical: answer `1`.
- `"gin"` and `"zen"`: one transformation, so they count once together.
- Different-length words can collide, since Morse code is not prefix-free.
- Repeated letters inside a word are encoded repeatedly, as required.
- Words sharing a code prefix but differing later, like `"a"` and `"ab"`: different transformations, because the extra letter appends a non-empty code.
