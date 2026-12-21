Count how many distinct three-character palindromes appear as subsequences of `s` (length up to 10^5, lowercase letters). A length-3 palindrome is always `c X c`: the outer characters are equal and the middle is arbitrary. The trap is enumerating triples or pairs of positions - `O(n^2)` or `O(n^3)` - and then deduplicating strings; with only 26 letters there is a much smaller structure to exploit.

## The key observation

For a fixed outer letter `c`, `c X c` is a subsequence iff some occurrence of `X` lies strictly between two occurrences of `c`. The widest possible window between two `c`s is `(first occurrence, last occurrence)`, so the set of possible middle letters is exactly the distinct characters in `s[first_c + 1 .. last_c - 1]`. No other pair of `c`s can offer more, so one scan per letter is enough.

## Approach

- For each letter `c` from `a` to `z`, find `l = first index of c` and `r = last index of c`.
- If `r - l <= 1` there is no window (letter absent, unique, or only adjacent occurrences) - skip it.
- Otherwise count the distinct characters in `s[l+1 .. r-1]` and add that count.
- The Python reference uses `len(set(s[l+1:r]))`; the C++ and Java references accumulate a 26-bit mask instead, setting one bit per character and incrementing only when the bit was new. Both count the same set.

```text
ans = 0
for c in 'a' .. 'z':
    l = first occurrence of c in s, or -1
    r = last occurrence of c in s, or -1
    if r - l > 1:
        ans += number of distinct characters in s[l+1 .. r-1]
return ans
```

Every counted triple `c X c` is a real subsequence, because the occurrences are in order `l < middle < r`. Conversely, given any palindromic subsequence `c X c` at positions `p < q < p'`, we have `l <= p < q < p' <= r`, so `q` lies inside the first/last window and `X` is in the counted set. Different middles give different strings, and each middle is counted once per outer letter, so the sum is exactly the number of distinct palindromes. Note the `int` conversion in the C++ reference: when `c` is absent both indices are `npos`, which becomes `-1`, so the empty interval `[0, -1)` contributes nothing.

## Complexity

- **Time:** `O(26 n) = O(n)` - one first/last search and one middle scan per letter.
- **Space:** `O(1)` - a 26-bit mask, or a set of at most 26 characters.

## Edge cases

- No letter repeats: answer 0 (`"adc"`).
- A letter appearing exactly three times, all equal: counts once, e.g. `"aaa"` gives `"aaa"`.
- Multiple embeddings of the same palindrome are still counted once - deduplication is by middle letter per outer letter.
- Absent letters must contribute nothing; with `-1` indices their interval is empty.
- `s.length` up to 10^5 rules out pair enumeration, not the 26-letter scan.
- A window can contain the same middle letter many times; the mask or set collapses them.
