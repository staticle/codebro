Find the length of the longest substring of a digit string that contains at most one adjacent pair of equal digits. With `n <= 50` a cubic enumeration would pass, but the property has a monotonicity that gives a linear sliding window: deleting characters from a semi-repetitive string can only remove adjacent pairs, never create new ones. The trap is to count pairs over the whole prefix instead of the current window, or to shrink the window without subtracting the pair that leaves it.

## Approach

Keep a window `[j, i]` and `cnt`, the number of equal adjacent pairs fully inside it. Extend `i` from `1` to `n - 1`:

- Add the pair ending at `i`: `cnt += (s[i] == s[i - 1])`.
- While `cnt > 1`, drop the left edge: `cnt -= (s[j] == s[j + 1])`, then `j += 1`.
- The window is now valid; update `ans = max(ans, i - j + 1)`.

Subtracting before incrementing `j` matters: the pair `(j, j + 1)` is exactly the pair that stops being inside the window when the left edge moves past `j`. `ans` starts at `1` because a single character is always valid.

```text
ans = 1, j = 0, cnt = 0
for i from 1 to n-1:
    if s[i] == s[i-1]: cnt += 1
    while cnt > 1:
        if s[j] == s[j+1]: cnt -= 1
        j += 1
    ans = max(ans, i - j + 1)
return ans
```

Invariant: after the while loop, `cnt` is the number of equal adjacent pairs in `s[j..i]`, and it is at most one; moreover `[j, i]` is the longest valid window ending at `i`, because the loop stopped only when removing the pair at `j` brought the count to one, so the window starting at `j - 1` was invalid (when `j > 0`). Every valid substring ending at `i` is therefore no longer than `i - j + 1`, and taking the maximum over all right ends covers every substring, giving the global optimum. `cnt` stays consistent with the window because each step adds or removes exactly the pair crossing the changed boundary.

## Complexity

- **Time:** `O(n)` - `i` and `j` each move forward at most `n` times.
- **Space:** `O(1)` - three counters.

## Edge cases

- `n = 1`: the loop does not run and the answer is `1`.
- All digits equal (`"1111111"`): the window can hold at most two characters, answer `2`.
- No equal neighbors: `cnt` never exceeds one, the window never shrinks, answer `n`.
- Exactly one equal pair: the whole string is valid.
- `"52233"`: the window ends at length 4 (`"5223"`), since the second pair forces a shrink.
- Two pairs far apart: the window keeps only the suffix after the earlier pair leaves, which is what the shrinking rule computes.
