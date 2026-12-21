We must decide whether `s` reads the same forwards and backwards after lowercasing and dropping everything that is not a letter or digit. Rebuilding a filtered string is simple but allocates `O(n)`; and there are easy mistakes: treating digits as non-alphanumeric (`"0P"` is not a palindrome), or forgetting that an all-punctuation string filters to the empty string, which is a palindrome.

## Approach

Two pointers, `i` at the left end and `j` at the right. At each step:

- If `s[i]` is not alphanumeric, advance `i`.
- Otherwise, if `s[j]` is not alphanumeric, retreat `j`.
- Otherwise compare `s[i]` and `s[j]` case-insensitively. A mismatch means not a palindrome; a match moves both pointers inward.

Stop when `i >= j` and return `true`.

```text
i = 0; j = n - 1
while i < j:
    if not alnum(s[i]): i += 1
    elif not alnum(s[j]): j -= 1
    elif lower(s[i]) != lower(s[j]): return false
    else: i += 1; j -= 1
return true
```

Invariant: every alphanumeric pair outside `[i, j]` has already matched. Each iteration either discards a character the definition ignores or compares the next surviving pair. A mismatch is therefore a real mismatch in the filtered string, and if the pointers meet or cross, all pairs matched. That is exactly the definition of a palindrome applied to the filtered, lowercased string.

## Complexity

- **Time:** `O(n)` - each character is visited at most once by one of the pointers.
- **Space:** `O(1)` - no filtered copy.

## Edge cases

- `" "` or `".,"`: filters to empty, returns `true` (the loop never compares).
- Single character: `i == j`, returns `true`.
- `"0P"`: `0` and `p` differ after lowercasing, returns `false`.
- `"ab_a"`: the underscore is skipped, `a`/`a` and `b`/`b` match, returns `true`.
- `"A man, a plan, a canal: Panama"`: returns `true`; `"race a car"` returns `false`.
