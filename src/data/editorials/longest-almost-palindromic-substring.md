Find the length of the longest substring of `s` that becomes a palindrome after removing exactly one character. With `s.length` up to `2500`, the naive trap is enumerating every substring and testing each one: that is cubic or worse. Even the quadratic "expand around every center" idea alone is not enough, because an almost-palindrome has a mismatch - a plain palindrome expansion stops at it and misses the longer windows that the mismatch character explains.

## The key observation

An almost-palindrome window is a palindrome plus one skipped character. So expand around each of the `2n` centers as usual; when expansion stops at mismatched positions `l` and `r`, the window can still be extended by deleting exactly one of the two mismatching characters. Delete the left one and keep expanding; delete the right one and keep expanding. Each center yields at most three candidate windows, so the whole search stays `O(n^2)`.

## Approach

For each center `(i, i)` and `(i, i+1)`, run the reference helper `f`:

1. Expand while `s[l] === s[r]` and both stay in bounds - this is the maximal plain palindrome around the center.
2. Set `l1 = l - 1, r1 = r` (delete `s[l]`, the left mismatch) and `l2 = l, r2 = r + 1` (delete `s[r]`, the right mismatch).
3. Expand each candidate further while characters match; the resulting window `[l1+1, r1-1]` (resp. `[l2+1, r2-1]`) has length `r1 - l1 - 1` (resp. `r2 - l2 - 1`).

Cap each candidate at `n`: when a boundary runs off the string, the formula can report a window longer than `s` itself. Take the maximum over all centers.

```text
for each center c in {(i,i), (i,i+1) for i in 0..n-1}:
    l, r = c
    while l >= 0 and r < n and s[l] == s[r]: l--, r++
    l1, r1 = l - 1, r        # delete left mismatch
    l2, r2 = l, r + 1        # delete right mismatch
    while l1 >= 0 and r1 < n and s[l1] == s[r1]: l1--, r1++
    while l2 >= 0 and r2 < n and s[l2] == s[r2]: l2--, r2++
    ans = max(ans, min(n, r1 - l1 - 1), min(n, r2 - l2 - 1))
return ans
```

## Complexity

- **Time:** `O(n^2)` - `2n` centers, each doing constant-structure expansions whose total steps per center are `O(n)`.
- **Space:** `O(1)`.

## Edge cases

- A plain palindrome of length >= 2 is almost-palindromic (delete any inner character), so `"abba"` returns `4` even without a mismatch.
- The whole string qualifies: `"abca"` returns `n`.
- Centers that start already mismatched, e.g. two equal letters at `(i, i)`: the expansion candidates still cover deleting one of them.
- Runs of one character: `"aa"` returns `2`.
- The `min(n, ...)` cap matters whenever expansion runs off either end.