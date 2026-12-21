Given an array of strings, return the first palindromic one, or `""` if none is. The lengths are tiny (at most 100 strings of 100 characters), so speed is not the issue; the trap is losing the word "first" - for example checking all words and returning the longest palindrome, sorting the array, or testing membership in a set of reversed strings. All of those find palindromes but not the earliest one. The reference solution simply scans left to right and stops at the first hit.

## Approach

- Iterate over `words` in their original order.
- Test each word for being a palindrome: either compare it with its reverse (the Python reference) or use two pointers, one at each end moving inward while the characters match (the Java reference).
- Return the word as soon as the test succeeds.
- If the loop finishes without a hit, return the empty string.

```text
for w in words:
    i = 0; j = len(w) - 1
    while i < j and w[i] == w[j]:
        i += 1; j -= 1
    if i >= j:
        return w
return ""
```

A word passes the two-pointer test exactly when it reads the same forward and backward: each successful comparison matches a character with its mirror, and the loop ends either on a mismatch or once every mirrored pair has been checked (the middle character, when the length is odd, needs no partner). Because the scan is in order and returns immediately, every word before the returned one failed the test, so the returned word is the first palindrome. If none passes, `""` is returned, matching the specification for "no such string".

## Complexity

- **Time:** `O(L)` where `L` is the total length of the words examined up to and including the first palindrome - worst case the sum over all words. Each word is tested in time proportional to its length.
- **Space:** `O(1)` extra with two pointers; the Python one-liner allocates a reversed copy of each word, i.e. `O(len(w))` at a time.

## Edge cases

- A single-character word is always a palindrome.
- Even-length palindromes like `"aa"` end with the pointers crossing; odd-length ones leave the middle character unchecked.
- No palindrome at all: returns `""`.
- The first word is palindromic: returns immediately.
- Later palindromes are irrelevant once an earlier one was found.
- Only lowercase letters are involved, so no case normalization is needed.
