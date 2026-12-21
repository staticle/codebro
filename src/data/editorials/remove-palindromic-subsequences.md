The string contains only `'a'` and `'b'`, and each step removes one palindromic subsequence - not necessarily contiguous. The alphabet, not the length, is the constraint that matters. The naive trap is to think in terms of substrings or to repeatedly search for a longest palindromic subsequence; but any run of a single letter is a palindrome, so all `'a'`s together form one palindromic subsequence and all `'b'`s another. That makes the answer never larger than 2, and the only question is whether it is 1.

## The key observation

- If `s` is already a palindrome, the whole string is one palindromic subsequence, so one step suffices.
- Otherwise two steps always suffice: remove every `'a'` first (the subsequence `"aaa..."` is a palindrome), then every `'b'` (also a palindrome).
- Fewer than two is impossible for a non-palindrome: a single step removes one palindromic subsequence, and to empty the string it would have to be the entire `s`, which would make `s` itself a palindrome.

So the answer is 1 or 2, decided purely by a palindrome check.

## Approach

```text
if s equals reverse(s):
    return 1
return 2
```

The reference implements exactly this check - a reversed-string comparison in Python, a two-pointer walk in C++. Note how much the two-letter alphabet matters: with more distinct letters the same strategy would need one step per letter.

## Complexity

- **Time:** `O(n)` - at most one comparison per symmetric pair of characters.
- **Space:** `O(1)` beyond the input with two pointers; the Python one-liner allocates a reversed copy, which is `O(n)`.

## Edge cases

- Length 1: a palindrome, so 1.
- `"ab"`: not a palindrome, so 2.
- `"abb"`: remove `"a"`, then `"bb"` - 2.
- `"baabb"`: not a palindrome - 2, even though `"baab"` can be removed first.
- All characters the same: a palindrome, so 1.
- Any non-palindrome over `{a, b}`: always exactly 2, never more.
