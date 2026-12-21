Given strings `s` and `p`, we must return every start index where a window of `s` is an anagram of `p`. An anagram is exactly a permutation, so two strings qualify iff they have the same character multiset - order is irrelevant. With `|s|` up to `3 * 10^4`, the naive trap is to take each of the `O(|s|)` windows and either sort it (`O(|p| log |p|)`) or recount it from scratch (`O(|p|)`), giving quadratic worst-case work. Both are wasteful: adjacent windows differ by one character leaving and one entering.

## Approach

Every candidate is exactly one window of length `n = |p|`, so there are only `m - n + 1` of them. Slide that fixed window across `s` and maintain its frequency counts incrementally:

- Build `need`, the counts of each character in `p`.
- Build `window`, the counts of `s[0 .. n-2]` - one character short of a full window.
- For each `i` from `n - 1` to `m - 1`: add `s[i]`, compare `window` with `need`, and if equal record `i - n + 1`. Then remove `s[i - n + 1]`, the character that will fall out of the next window.

With a 26-slot array, comparison is a fixed 26 checks, so the whole scan is linear. An early return handles `m < n`, where no window exists.

```text
need = counts of p
window = counts of s[0 .. n-2]
answer = []
for i from n-1 to m-1:
    window[s[i]] += 1
    if window == need:
        answer.append(i - n + 1)
    window[s[i - n + 1]] -= 1
return answer
```

Invariant: just before iteration `i`, `window` counts exactly `s[i-n+1 .. i-1]`. Adding `s[i]` makes it count `s[i-n+1 .. i]`, a full length-`n` window. Two strings are anagrams exactly when their multisets agree, and the frequency maps represent those multisets exactly, so the equality test accepts precisely the anagram windows. Removing the leftmost character restores the invariant for `i + 1`. Each window is examined once and no window of another length can be an anagram of `p`, so the answer is complete.

## Complexity

- **Time:** `O(m + n)` - each character of `p` and of `s` is counted a constant number of times, and each comparison costs `O(26)`.
- **Space:** `O(1)` - two 26-entry count arrays (or `O(σ)` for an arbitrary alphabet).

## Edge cases

- `|s| < |p|`: no window fits, return an empty list immediately.
- `|p| = 1`: every window is a single character; every occurrence of it is recorded.
- `|s| = |p|`: only index `0` can be in the answer.
- Overlapping anagrams (`"abab"` with `p = "ab"`): indices `0, 1, 2` are all valid, which is why windows must not be skipped after a match.
- Repeated characters: equality is multiset equality, so `"aab"` is not accepted for `p = "ab"` even though the sets match.
- Characters that drop to zero count: they remain keys in some map implementations but contribute zero, which multiset comparison treats as absent.
