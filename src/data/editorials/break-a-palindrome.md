Every replacement keeps the length, so lexicographic order is decided at the first position where two candidates differ. That is the constraint that matters: to make the string as small as possible we want the earliest position to become as small as possible, and `'a'` is the floor. The naive trap is trying all single replacements, checking each for palindromicity, and comparing strings: correct but wasteful, and it hides the structure that makes the answer obvious.

## Approach

The reference scans only the first half, indices $0 \le i < \lfloor n/2 \rfloor$, because the second half mirrors the first and the middle character (odd lengths) is unpaired - changing it leaves every mirrored pair equal, so the string stays a palindrome.

- Walk `i` from 0 while `s[i] == 'a'` and `i < n/2`.
- If an `i < n/2` remains, then `s[i] != 'a'`: set it to `'a'`. This is the earliest position that can decrease, and the change breaks the palindrome because the mirrored position still holds the old, larger character.
- Otherwise every character in the first half is `'a'`: no position can be decreased. The smallest possible non-palindrome comes from increasing the last character from `'a'` to `'b'` - the smallest increase at the least significant position.
- A one-character string has no pair to break, so return the empty string.

```text
if n == 1: return ""
i = 0
while i < n / 2 and s[i] == 'a':
    i += 1
if i == n / 2:
    s[n - 1] = 'b'
else:
    s[i] = 'a'
return s
```

Why is this optimal? In the first case, any candidate smaller than ours would have to differ from it at some position before `i`, but those positions are `'a'` and cannot be made smaller; at position `i` ours is `'a'`, also minimal. So no non-palindrome is smaller, and ours is one because `s[i] = 'a'` differs from the mirrored character. In the second case, no first-half position can shrink, so every valid candidate must increase something; among those, the lexicographically smallest increase is the latest possible position set to the smallest larger letter, which is the last character to `'b'`. It is indeed not a palindrome since the first character is `'a'`.

## Complexity

- **Time:** `O(n)` - one scan over at most half the string, plus `O(1)` to write the answer.
- **Space:** `O(n)` for the mutable character array the reference works on; only a handful of indices are kept besides it.

## Edge cases

- `"a"` (length 1): returns `""`; no replacement can break it.
- `"aa"`: the first half is all `'a'`, so the result is `"ab"`.
- `"aba"`: the middle `'b'` is never considered; the result is `"abb"`.
- `"abccba"`: position 0 is `'a'` and position 1 is `'b'`, so it becomes `"aaccba"`.
- All characters `'a'` of any length: the last character becomes `'b'`.
