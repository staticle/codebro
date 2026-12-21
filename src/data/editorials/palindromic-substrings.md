Count every contiguous substring that reads the same forwards and backwards - each position counts separately, so `"aaa"` has six. Checking all `O(n^2)` substrings with an `O(n)` comparison is `O(n^3)`; a boolean DP table is `O(n^2)` time and space. The reference expands around each possible center instead, which needs no table.

## Approach

Every palindrome has exactly one center: a character for odd lengths, or the gap between two characters for even lengths. A string of length `n` has `2n - 1` centers. Number them `k = 0 .. 2n-2` and set `i = k // 2`, `j = (k + 1) // 2`: for even `k`, `i = j` is an odd center at `i`; for odd `k`, `j = i + 1` is an even center between them. Expand outwards while both indices are in range and the characters match; each successful step is one more palindrome.

```text
ans = 0
for k = 0 .. 2n-2:
    i = floor(k / 2)
    j = floor((k + 1) / 2)
    while i >= 0 and j < n and s[i] == s[j]:
        ans += 1
        i -= 1
        j += 1
return ans
```

Each expansion step at center `k` certifies one palindrome `s[i..j]`: everything inside is equal by the previous steps, and the new outer characters match. Conversely, every palindromic substring `s[l..r]` has center `l + r` and is reached from it after exactly `r - l` expansions, so it is counted once. Distinct centers mean no substring is counted twice, and the loop counts nothing that is not a palindrome.

## Complexity

- **Time:** `O(n^2)` - worst case all characters are equal and every expansion runs to the boundary; the total expansion work over all centers is `O(n^2)`.
- **Space:** `O(1)` - only the two indices and the counter.

## Edge cases

- `n = 1`: one center, one palindrome.
- All characters equal: every substring is a palindrome, `n(n+1)/2`.
- No repeats (`"abc"`): only the `n` single characters.
- Even-length palindromes (`"abba"`) need the gap centers, so both parities must be enumerated.
- The Python and C++ references write `~i` for `i >= 0`: it is true exactly while `i != -1`, and the loop never lets `i` drop below `-1`.
- Characters are lowercase English letters, but the expansion makes no assumption beyond equality.
