Count the substrings of `s` that contain only one distinct letter. With `n <= 1000` an `O(n^2)` check of every substring would pass, but that is the naive trap: it re-examines the same characters over and over. The structure of the problem is much simpler - such substrings can only live inside maximal runs of equal characters.

## The key observation

Split `s` into maximal runs of identical letters, e.g. `"aaaba"` becomes `"aaa"`, `"b"`, `"a"`. A substring has one distinct letter exactly when it lies wholly inside one run. A run of length `L` contains `L(L+1)/2` substrings (choose two boundaries among `L + 1` positions, or count 1 of length 1, 2 of length 2, ...), and the runs are disjoint, so summing that over all runs counts every qualifying substring exactly once.

## Approach

The reference solution (Java) scans the runs directly:

- Start at `i = 0`.
- Find `j`, the first index at or after `i` where the character differs from `s[i]` (or `n`).
- The run is `s[i..j-1]` with length `j - i`; add `(1 + j - i) * (j - i) / 2` to the answer.
- Continue from `i = j` until the end of the string.

```text
ans = 0
i = 0
while i < n:
    j = i
    while j < n and s[j] == s[i]:
        j += 1
    L = j - i
    ans += L * (L + 1) / 2
    i = j
return ans
```

No extra memory is needed - the run boundaries are found on the fly and the triangular number is computed in closed form.

Every substring with one distinct letter is contiguous and all its characters are equal, so it cannot cross a run boundary; it is a substring of exactly one maximal run. Conversely, every substring of a run consists of copies of a single letter and is therefore counted. Since the runs partition the string, each qualifying substring belongs to exactly one run and is counted once by its run's `L(L+1)/2` terms. The outer loop advances `i` to `j > i` on every iteration, so it terminates after touching each run once.

## Complexity

- **Time:** `O(n)` - each character is inspected a constant number of times as `i` and `j` sweep forward.
- **Space:** `O(1)` - only the two indices and the accumulator.

## Edge cases

- A single character - one run of length 1, answer `1`.
- All characters equal - one run of length `n`, answer `n(n+1)/2`, which fits comfortably in 32 bits for `n <= 1000`.
- All characters distinct - `n` runs of length 1, answer `n`.
- The run at the end - the inner loop stops at `n`, and `i = n` ends the outer loop.
- Mixed runs - each contributes independently; no subtraction is needed.
