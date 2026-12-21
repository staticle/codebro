A word is valid when it is at least three characters long, contains only letters and digits, and has at least one vowel and at least one consonant. The input is tiny (at most 20 characters) and may also contain `'@'`, `'#'` and `'$'`, so the solution is one careful pass rather than an algorithm. The naive trap is treating every non-vowel as a consonant: a digit is neither, so `"123"` must fail even though every character is a "non-vowel". Uppercase vowels count as vowels, and only letters can be consonants.

## Approach

Scan the word once, keeping two flags and rejecting illegal characters immediately:

- Check `len(word) >= 3` first; if not, return false without scanning.
- Put `aeiouAEIOU` in a set.
- For each character: if it is neither a letter nor a digit, return false. If it is a letter, set `has_vowel` or `has_consonant` depending on whether it belongs to the vowel set.
- Return `has_vowel and has_consonant`.

```text
if len(word) < 3:
    return false

has_vowel = false
has_consonant = false
vowels = set("aeiouAEIOU")

for c in word:
    if c is not a letter and c is not a digit:
        return false
    if c is a letter:
        if c in vowels:
            has_vowel = true
        else:
            has_consonant = true

return has_vowel and has_consonant
```

After every prefix, the two flags say whether that prefix contains a vowel and a consonant, and no illegal character has been seen. Each character updates the flags honestly: digits change neither, which is exactly right because they are not consonants. The scan never skips a character, so reaching the end means the whole word is alphanumeric. The final conjunction is therefore true exactly when all four validity conditions hold.

## Complexity

- **Time:** `O(n)` - one pass over the word.
- **Space:** `O(1)` - two booleans and a fixed vowel set.

## Edge cases

- `"234Adas"` returns `true` - `'A'` is a vowel and `'d'`, `'a'`, `'s'` supply consonants.
- `"b3"` returns `false` - shorter than 3, even though it has a consonant.
- `"a3$e"` returns `false` - `'$'` is not a letter or digit.
- `"123"` returns `false` - digits are not consonants, so there is no consonant.
- `"aeiou"` returns `false` - no consonant.
- `"ABCDE"` returns `true` - uppercase vowels are recognized.
- A word of digits and vowels only always fails, and a word of digits and consonants only always fails.
