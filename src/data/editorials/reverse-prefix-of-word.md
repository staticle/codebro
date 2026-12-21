Given a 0-indexed string `word` and a character `ch`, reverse the prefix that ends at the first occurrence of `ch`, inclusive, and return the result; if `ch` never occurs, return `word` unchanged. The string is at most 250 characters, so any straightforward implementation passes - the whole task is getting the boundary right. The naive traps are reversing up to the last occurrence instead of the first, excluding `ch` from the reversed segment, or reversing the entire word rather than just the prefix.

## Approach

1. Find the first index `i` where `word[i] == ch`. In the reference this is `word.find(ch)`, which scans from the left and returns `-1` when absent.
2. If `i == -1`, return `word`.
3. Otherwise return the characters `word[i], word[i-1], ..., word[0]` followed by `word[i+1:]` unchanged.

```text
i = index of first ch in word, or -1
if i == -1:
    return word
return reverse(word[0..i]) + word[i+1..]
```

The reference writes the reversed prefix as `word[i::-1]`: start at index `i` and step backwards to index 0. The suffix is `word[i + 1:]`, a plain copy.

The result is correct by construction: the first `i + 1` characters are emitted in reverse order, so `ch` lands at position 0 and the original `word[0]` lands at position `i`; every character after `i` keeps its index. Because `find` returns the leftmost match, any later occurrence of `ch` stays in the untouched suffix. When `ch` is absent, no segment is defined and the original string is returned.

## Complexity

- **Time:** `O(n)` - one left-to-right scan to locate `ch`, one pass to reverse and copy.
- **Space:** `O(n)` for the returned string (the input is not mutated). At most 250 characters.

## Edge cases

- `ch` at index 0: the prefix has length 1, so the result equals `word`.
- `ch` absent: `word` is returned unchanged.
- `ch` appears several times: only the first occurrence bounds the reversal.
- `ch` at the last index: the whole word is reversed.
- Single-character word equal to `ch`: returns the same one-character string.
- Uppercase letters or other characters cannot appear per the constraints, so no comparison normalization is needed.
