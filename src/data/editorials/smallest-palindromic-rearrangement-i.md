The input is guaranteed to be a palindromic string of up to 10^5 lowercase letters, and we must return the lexicographically smallest palindromic permutation of it. Enumerating permutations - or even all distinct palindromic ones - is hopeless at that length. The structural escape is that a palindrome is fully determined by its first half plus at most one middle character, so the task reduces to ordering the half multiset as small as possible.

## The key observation

In a palindrome every character count is even except possibly one, which sits in the middle. So any palindromic permutation consists of a first half that is a permutation of the multiset `{c: count(c) / 2}`, the odd character (if any) in the middle, and the reverse of the half at the end. For two candidates of the same length, comparing the first halves decides the comparison: if the halves differ, the smaller half yields the smaller palindrome, and if the halves are equal the palindromes are identical. The middle character only matters after the half is fixed, so the lexicographically smallest half - the multiset written in sorted order - gives the answer.

## Approach

- Count the 26 letters of `s`.
- Walk the alphabet from `a` to `z`: append `c` repeated `cnt[c] / 2` times to `half`, and if `cnt[c]` is odd remember `c` as the middle.
- Return `half + middle + reverse(half)`.

```text
cnt = [0] * 26
for ch in s:
    cnt[ch - 'a'] += 1

half = ""
mid = ""
for c in 'a' .. 'z':
    half += c repeated cnt[c] / 2
    if cnt[c] % 2 == 1:
        mid = c
return half + mid + reverse(half)
```

The constructed string is a valid palindromic permutation: it uses each letter exactly `2 * (cnt[c] / 2)` times plus the odd one in the middle, and it reads the same forwards and backwards. It is minimal because every palindromic permutation has the same shape with the same forced middle, and its half is some ordering of the same multiset; the sorted ordering is the smallest such ordering, and the first position where another ordering differs already makes the whole palindrome larger. The mirror is not a choice - it is forced by the palindrome requirement.

## Complexity

- **Time:** `O(n + 26)` - one pass to count, one alphabet pass to build the half, and the output itself is `O(n)`.
- **Space:** `O(n)` for the returned string (plus the fixed 26-slot counter).

## Edge cases

- `"z"`: half and middle handling gives `"z"`.
- Even length, e.g. `"aa"`: no odd count, `mid` stays empty, output `"aa"`.
- `"babab"`: half is `"ab"`, middle `"b"`, output `"abbba"`.
- `"daccad"`: output `"acddca"`.
- All characters identical: the output equals the input.
- Odd length with the odd letter not being the largest: it is forced into the middle, where it cannot affect the lexicographic order.
