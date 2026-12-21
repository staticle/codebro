Given `s` of lowercase letters, up to $10^5$ long, decide whether deleting at most one character can make it a palindrome. The obvious brute force - try every deletion and check each result - is $O(n^2)$, around $10^{10}$ character comparisons at the limit. A subtler trap is treating the budget as exactly one deletion: an already-palindromic string must return true without deleting anything.

## The key observation

Scan with two pointers until they disagree at `s[i] != s[j]`. In any final palindrome obtained with at most one deletion, at least one of these two characters must be gone: everything outside them already matches, so if both survived they would sit in mirrored positions and would have to be equal. The only two candidates are therefore "delete `s[i]`" or "delete `s[j]`", and the remaining substring must already be a palindrome.

## Approach

- Keep `i = 0`, `j = n - 1`.
- While `i < j` and `s[i] == s[j]`, move both inward.
- On a mismatch, return whether `s[i..j-1]` or `s[i+1..j]` is a palindrome.
- If the pointers meet, return true.

```text
check(i, j):
    while i < j:
        if s[i] != s[j]: return false
        i += 1; j -= 1
    return true

i = 0; j = n - 1
while i < j:
    if s[i] != s[j]:
        return check(i, j - 1) or check(i + 1, j)
    i += 1; j -= 1
return true
```

If the outer loop exits, every mirrored pair matched and `s` is already a palindrome. On a mismatch, the observation says a solution with at most one deletion must delete one of the two characters, and `check` tests exactly those two possibilities - it is a plain palindrome test on the rest, with no further deletion allowed. If either succeeds, one deletion suffices; if both fail, no single deletion can fix the mismatch, since any other deletion would leave both mismatched characters in place. The first mismatch is the only place a decision is needed, because all earlier pairs were equal and remain untouched.

## Complexity

- **Time:** `O(n)` - the outer scan advances inward, and the two `check` calls together scan at most the remaining substring, so at most two passes.
- **Space:** `O(1)` - only indices; `check` is iterative.

## Edge cases

- Already a palindrome: the loop exits, true, zero deletions.
- `"abc"`: mismatch, neither `"ab"` nor `"bc"` is a palindrome, false.
- `"abca"`: delete `c`, true.
- `"aba"` and single characters: true.
- `"ab"`: one deletion leaves `"a"`, true.
- `"deeee"`: deleting the leading `d` works.
- Empty string: true, though the constraints exclude it.
