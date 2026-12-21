A substring is nice when every letter it contains appears in both cases. Given $n \le 100$, return the longest nice substring, preferring the earliest one, or an empty string. The trap is overcomplicating it with divide and conquer or bitmask schemes; with such a small bound the reference simply enumerates every substring while maintaining its character set incrementally, and reuses that set for the niceness test.

## Approach

1. Keep `ans = ""`.
2. For each start `i`, create an empty set `seen`.
3. Extend the end `j` from `i` to `n - 1`, adding `s[j]` to `seen`.
4. If every `c` in `seen` has both `c.lower()` and `c.upper()` in `seen`, and the length `j - i + 1` is strictly greater than `len(ans)`, set `ans = s[i..j]`.
5. Return `ans`.

```text
ans = ""
for i in 0 .. n-1:
    seen = empty set
    for j in i .. n-1:
        seen.add(s[j])
        nice = true
        for c in seen:
            if c.lower() not in seen or c.upper() not in seen:
                nice = false
                break
        if nice and j - i + 1 > len(ans):
            ans = s[i..j]
return ans
```

Every substring is considered exactly once as a pair $(i, j)$, and `seen` at that moment is exactly the set of characters in `s[i..j]`, so the test is precisely the definition of nice. Updating only on strictly greater length means a later substring of equal length never replaces an earlier one, which gives the required earliest occurrence. If nothing passes, `ans` stays empty. Maintaining the set incrementally rather than rebuilding it per substring is what keeps the constant factor small.

## Complexity

- **Time:** $O(n^3)$ worst case - $O(n^2)$ substrings, each niceness test scans at most the distinct characters, capped at 52 by the alphabet and at $n$ by the substring.
- **Space:** $O(n)$ for the set; $n \le 100$ makes the whole thing trivial.

## Edge cases

- `"c"` returns `""` - a single letter is never nice, since there is no second case.
- `"Bb"` returns `"Bb"`.
- A string that is entirely nice returns itself.
- Ties: `"YazaAay"` returns `"aAa"`, the earliest longest, because of the strict `>`.
- A letter appearing in both cases far apart keeps the set test honest; no counts or positions are needed.
