A substring `t` of `s` is self-contained when `t != s` and every character occurring in `t` occurs nowhere in the rest of `s`. Equivalently: for each character of `t`, all of its occurrences in `s` lie inside `t`. With `|s|` up to `5 * 10^4` there are about `1.25 * 10^9` substrings, so testing each candidate - or scanning each one to death - is hopeless. The first and last occurrence positions of each character are enough to recognize the property.

## The key observation

Any self-contained substring must start at the first occurrence of its first character: if `s[i]` had appeared earlier, that occurrence would lie outside the substring and break the condition. So there are at most 26 starting positions worth trying, one per distinct character. For a fixed start `i`, a window `[i, j]` is self-contained exactly when no character in it occurs before `i`, and `j` is at least the last occurrence of every character in it. While extending the window we track `mx`, the maximum last occurrence seen; the condition `mx == j` means the window is closed - every character in it ends inside it.

## Approach

Compute `first[c]` and `last[c]` for the 26 letters. For each character `c`, start at `i = first[c]`, set `mx = last[c]`, and extend `j` from `i` to the end. If the character at `j` first occurs before `i`, stop - the window can never be self-contained again. Otherwise fold its last occurrence into `mx`, and when `mx == j` and the window is shorter than the whole string, record its length.

```text
first, last = first and last occurrence of each letter
ans = -1
for c in alphabet where c occurs:
    i = first[c]
    mx = last[c]
    for j in i .. n-1:
        a = first[s[j]]
        b = last[s[j]]
        if a < i: break
        mx = max(mx, b)
        if mx == j and j - i + 1 < n:
            ans = max(ans, j - i + 1)
return ans
```

While scanning, no character in `[i, j]` has an occurrence before `i` (the break guarantees it), and `mx` is the largest last occurrence among them, so `mx == j` means every character of the window ends inside it - self-contained, provided the window is not all of `s`. Conversely, take any self-contained `t = [i, j]`; its start is the first occurrence of `s[i]`, so it is tried, and every character of `t` has first occurrence at least `i` and last occurrence at most `j`, so the scan never breaks early and reaches `mx == j`. Every self-contained substring is therefore considered, and only self-contained windows are recorded.

## Complexity

- **Time:** `O(26 * n)` = `O(n)` - at most 26 starts, and each scan stops when a character from before the start appears.
- **Space:** `O(1)` for the 26 first/last entries and counters.

## Edge cases

- A substring equal to `s` is excluded, even if it is trivially "self-contained" - the `j - i + 1 < n` check enforces this.
- A character appearing exactly once gives a length-1 self-contained substring, so isolated unique letters are found.
- `"abab"` returns `-1`: every candidate window either includes a character that also appears outside or spans the whole string.
- Repeated characters like `"aaaa"` return `-1` for length 2+, since `'a'` always occurs outside any proper window.
- Windows are never empty; the start is always a real character position.
