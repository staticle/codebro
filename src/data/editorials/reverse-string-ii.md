For every block of `2k` characters, reverse only its first `k`; when fewer than `k` characters remain, reverse all of them, and when between `k` and `2k` remain, reverse the first `k` and keep the rest. The traps are all boundary conditions: reversing the second half, reversing nothing when the tail is short, or mishandling the case where the remaining tail is shorter than `k`.

## Approach

Work on a mutable list of characters and walk the string in steps of `2k`:

- For each start `i = 0, 2k, 4k, ...`, take the slice `[i, i + k)` and replace it with its reverse.
- The final slice is clamped automatically at the end of the list, which is exactly the "reverse all remaining characters if fewer than `k`" rule.
- Join back into a string.

```text
cs = list(s)
for i in range(0, len(cs), 2 * k):
    cs[i : i + k] = reversed(cs[i : i + k])
return join(cs)
```

Each window `[2k t, 2k (t+1))` is independent: the reversal touches only its first `k` positions, and the next window starts after the untouched second half. If the remaining tail has length `r`:

- `r >= k`: the slice has exactly `k` characters and is reversed; the rest of the tail is untouched because the loop's next start is beyond it.
- `r < k`: the slice is the whole tail, so all of it is reversed.

The windows partition the string, so every character is processed exactly once with the correct rule, which gives the required output.

## Complexity

- **Time:** `O(n)` - the slices across all iterations cover `O(n)` characters in total.
- **Space:** `O(n)` for the character list (and the returned string).

## Edge cases

- `k = 1`: every window reverses one character, so the string is unchanged.
- `k >= n`: the first window reverses the entire string, then the loop ends.
- `"abcdefg"`, `k = 2`: `"bacdfeg"` - windows `ab|cd|ef` and the final `g`.
- `"abcd"`, `k = 2`: `"bacd"` - a full window, second half untouched.
- `"abcde"`, `k = 3`: `"cbade"` - the tail after the first slice is shorter than `k` and is left as is.
- `"abcde"`, `k = 2`: `"bacde"` - after the full window, the last character is a tail shorter than `k` and gets reversed (trivially).
- Single character: returned unchanged.
