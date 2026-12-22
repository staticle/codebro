Replace every space in `s` with `%20` and return the new string. `s` may be up to 10,000 characters. The naive trap is inserting into the middle of a mutable string (or reallocating on every space), which turns into `O(n^2)` copying, and in C, assuming the input buffer has room for the two extra bytes per space - overwriting the input is unsafe unless the buffer was sized for it.

## Approach

One left-to-right pass into a new buffer. For each character, append the character itself, or the three-character sequence `%20` if it is a space. In C the reference does two passes: first measure `len` and count spaces, then allocate `len + 2 * spaces + 1` bytes (including the terminator) and fill it.

```text
out = empty
for c in s:
    if c == ' ':
        out += "%20"
    else:
        out += c
return out
```

The output is exactly the concatenation of `f(c)` over the input characters, where `f(' ') = "%20"` and `f(c) = c` otherwise; the loop appends those pieces in order, so the result is correct. Each space grows the length by 2 - `%20` is three bytes replacing one - which is why the C allocation is `len + 2 * spaces + 1`. A dynamic string builder (the Python `replace`, the Go `strings.Replace`, the C++ `ans += ...`) hides the same process; its amortized growth keeps the pass linear.

## Complexity

- **Time:** `O(n)` - each input character is visited once, and appending to a growing buffer is amortized `O(1)`.
- **Space:** `O(n)` for the result (the C version allocates exactly `len + 2 * spaces + 1` bytes).

## Edge cases

- Empty string: returns the empty string.
- No spaces: returns an equal string.
- All spaces (`"   "`): returns `"%20%20%20"`.
- Consecutive spaces and spaces at either end: each is replaced independently; nothing is trimmed.
- Only the literal space (U+0020) should be replaced - a regex like `/\s/g` also matches tabs and newlines and would encode them too.
