Return the first character of `s` that occurs exactly once, or a single space when every character repeats. The string can be 50,000 characters long, so the trap is comparing each character with the rest of the string - `O(n^2)` - or returning a character as soon as it looks unique without knowing about later occurrences.

## Approach

Two passes over a 26-slot frequency array (the reference assumes lowercase `a`-`z`).

1. Count every character.
2. Walk the string again in order and return the first character whose count is 1.
3. If none qualifies, return `" "`.

```text
cnt = [0] * 26
for c in s:
    cnt[c - 'a'] += 1
for c in s:
    if cnt[c - 'a'] == 1:
        return c
return " "
```

After the first pass `cnt[c]` is the total number of occurrences of `c`, not just those seen so far. The second pass visits positions in string order, so the first position whose character has total count 1 is exactly the first character that appears once; later duplicates can no longer mislead it. If no position qualifies, no character is unique and the specified space is returned.

A one-pass variant is also possible: store each character's first index and invalidate the entry when it repeats, then take the smallest surviving index. The two-pass count is simpler and equally linear, and it returns the character itself rather than an index.

## Complexity

- **Time:** `O(n)` - two passes over the string.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- Empty string: returns `" "`.
- Single character: returned immediately.
- `"abaccdeff"`: returns `"b"`.
- All characters repeated: `" "`.
- The fallback is a one-character string holding a space, not an empty string.
- The only unique character at the end: the second pass reaches it after discarding the repeats.
- Input outside `a`-`z` would need a hash map instead of the fixed array.
