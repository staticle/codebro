`s` is an acronym of `words` when it equals the first character of every word, concatenated in order. With at most 100 words there is no performance angle; the only real trap is comparing without checking lengths - `["an", "apple"]` with `s = "a"` shares its first letter with the joined `"aa"` but is not an acronym, and a loop that stops when `s` runs out would wrongly accept it. The same loop can also run off the end when `s` is longer than the joined acronym.

## Approach

1. If `s.length != words.length`, return false - the acronym always has one character per word.
2. Otherwise compare `s[i]` with `words[i][0]` for every `i`, returning false on the first mismatch.
3. Return true if all match.

This is the same test as the reference's `"".join(w[0] for w in words) == s`, done without building the joined string: the length check replaces the length part of string equality, and the per-index comparison replaces the character part. It also avoids indexing past the end of either operand and exits early on the first difference.

```text
if len(s) != len(words): return false
for i in 0 .. len(words)-1:
    if s[i] != words[i][0]: return false
return true
```

Two strings are equal exactly when they have the same length and the same character at every index. The concatenation of first characters has length `words.length`, so the length guard rejects exactly the cases where `s` is too short or too long; after it, the loop checks every character position, so it accepts exactly when `s` equals that concatenation. Since `words[i]` is non-empty by the constraints, `words[i][0]` is always defined.

## Complexity

- **Time:** `O(n)` where `n = words.length` - one comparison per word, with early exit.
- **Space:** `O(1)` extra - the reference builds a string of length `n`, so `O(n)` there.

## Edge cases

- `s` shorter than `words`: false, even if it matches a prefix (the `["an","apple"] / "a"` case).
- `s` longer than `words`: false, even if it extends the acronym.
- Single word: true iff `s` is exactly one character equal to its first letter.
- Repeated first letters (`["an","apple"]` with `"aa"`): true.
- Case matters, but the constraints guarantee lowercase letters.
- Words of length 1: fine, their first character is the whole word.
