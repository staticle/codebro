Replace every `'?'` with a lowercase letter, never touching the fixed letters, so that no two adjacent characters are equal. Any valid result is accepted. With $n \le 100$, a `'?'` has at most two forbidden letters - its left and right neighbors - while 26 letters exist, so a choice is always available. The naive traps are picking a letter without checking the right neighbor (which may be a fixed letter) and trying to backtrack over choices that can never conflict.

## Approach

- Turn the string into a mutable list of characters.
- Scan left to right. When position `i` is `'?'`, try the letters `a`, `b`, `c` in that order.
- Skip a candidate if it equals `s[i-1]` (already final, because we process left to right) or `s[i+1]` in the current string (the right neighbor is either a fixed letter or still `'?'`, which never equals a letter).
- Write the first candidate that survives and move on. Three candidates suffice since at most two letters are forbidden.
- Join the list back into a string.

```text
s = list of characters
for i in 0..n-1:
    if s[i] == '?':
        for c in 'a', 'b', 'c':
            if (i > 0 and s[i-1] == c) or (i + 1 < n and s[i+1] == c): continue
            s[i] = c
            break
return join(s)
```

The invariant after processing index `i` is that positions `0..i` contain no two equal adjacent characters and every filled `'?'` differs from its fixed right neighbor if there is one. The base is empty. When filling `i`, the candidate avoids the final left neighbor and the current right neighbor; if the right neighbor is itself a `'?'`, it is filled later and will in turn avoid `s[i]`. Fixed letters already satisfy the guarantee except next to `'?'`, so by induction the final string has no consecutive repeats. Some candidate always survives because only two letters can be excluded, so the loop never fails.

## Complexity

- **Time:** `O(n)` - each position tries at most three constant-time candidates.
- **Space:** `O(n)` for the mutable copy of the string.

## Edge cases

- `n = 1` and `s = "?"`: returns `"a"`.
- Leading `'?'`: no left neighbor to avoid.
- Trailing `'?'`: no right neighbor to avoid.
- All `'?'`: alternating letters are produced, e.g. `"abab..."`.
- No `'?'`: the string is returned unchanged.
- Two fixed letters around a `'?'`, e.g. `"a?b"`: `a` and `b` are both skipped, so `"acb"` is chosen.
- The guarantee promises no consecutive repeats among fixed letters, so only `'?'` needs attention.
