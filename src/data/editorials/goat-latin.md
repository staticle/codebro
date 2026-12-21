We translate each word of the sentence: a vowel-initial word keeps its letters and gains `ma`; a consonant-initial word moves its first letter to the end and gains `ma`; and the word at 1-based position $i$ gains $i$ trailing `a`s. The sentence is short (at most 150 characters), so the only real traps are detail traps: using 0-based positions for the `a` count, testing vowels case-sensitively, or appending `ma` before the rotation.

## Approach

Split on the single spaces. For each word at 1-based index `i`: test the lowercased first character against `a e i o u`; if it is a consonant, rotate the word by moving the first character to the end; then append `ma` followed by `i` copies of `a`. Join the transformed words with single spaces.

```text
words = sentence.split(" ")
out = []
for i in 1..len(words):
    w = words[i-1]
    if lower(w[0]) not in {a, e, i, o, u}:
        w = w[1:] + w[0]
    out.append(w + "ma" + "a" * i)
return out.join(" ")
```

Each word is transformed by exactly the three rules, applied in the order the statement gives: the rotation depends only on the original first letter, the `ma` is unconditional, and the `a` run depends only on the word's position. Lowercasing the first letter makes the vowel test match the statement's mixed-case input (`I`, `The`). Since the input has no leading or trailing spaces and words are separated by exactly one space, splitting and rejoining preserves the word sequence exactly; every word is independently correct, so the whole sentence is.

## Complexity

- **Time:** $O(L + W^2)$ - each word is processed once, and the trailing `a` runs dominate; this equals the output length for sentence length $L$ and $W$ words.
- **Space:** $O(L + W^2)$ for the output, which is tiny under the constraints.

## Edge cases

- Single word `"I"`: `"Imaa"` - vowel, and the first word gets one `a`.
- Uppercase consonant `"The"`: `"heTmaa"`.
- One-letter consonant `"b"`: the rotation leaves it unchanged, giving `"bmaa"`.
- All-caps word such as `"AEIOU"`: uppercase vowels are recognized after lowercasing.
- Many words: the `a` run grows with position, so later words are much longer.
