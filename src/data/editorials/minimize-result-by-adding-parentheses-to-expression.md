Given a string `expression` of the form `"<num1>+<num2>"`, insert exactly one pair of parentheses - the left one somewhere left of the `+`, the right one somewhere right of it - to make the value as small as possible, and return the resulting string. Digits are all `1`-`9`, the string has length at most 10, and any answer fits a signed 32-bit integer. The naive trap is to assume the parentheses must enclose the whole sum, or to only try `(num1+num2)`: digits left outside the parentheses multiply the parenthesized value implicitly, as in `2(47+38) = 2 * 85`, so the search space is all pairs of cut positions.

## Approach

Split at the `+` into `l` and `r`. Choose `i` in `[0, len(l))` as the start of the inside-left part and `j` in `[0, len(r))` as the end (inclusive) of the inside-right part. The candidate string is `l[:i] + "(" + l[i:] + "+" + r[:j+1] + ")" + r[j+1:]`, which evaluates to `a * (b + c) * d` with `a = int(l[:i])` (or 1 when empty), `b = int(l[i:])`, `c = int(r[:j+1])`, `d = int(r[j+1:])` (or 1 when empty). Enumerate every pair, keep the smallest value, and return its string.

```text
l, r = split expression at '+'
best = infinity
ans = ""
for i in 0..len(l)-1:
    for j in 0..len(r)-1:
        b = int(l[i:])
        c = int(r[:j+1])
        a = 1 if i == 0 else int(l[:i])
        d = 1 if j == len(r)-1 else int(r[j+1:])
        v = a * (b + c) * d
        if v < best:
            best = v
            ans = l[:i] + "(" + l[i:] + "+" + r[:j+1] + ")" + r[j+1:]
return ans
```

Every legal placement maps to exactly one pair `(i, j)`: the left parenthesis sits at a gap in `l` (or before all of it) and the right one at a gap in `r` (or after all of it), and juxtaposition of a number with a parenthesized group means multiplication. Conversely every pair produces a valid expression. So the enumeration covers exactly the legal candidates and the minimum is exact. Empty prefix and suffix factors are the multiplicative identity, which is why they become 1 rather than 0 or being skipped.

## Complexity

- **Time:** `O(m n (m + n))` for the substring conversions, with `m + n <= 9` - at most a few hundred operations.
- **Space:** `O(m + n)` for the substrings and the answer.

## Edge cases

- `i = 0` and `j = len(r) - 1` wraps the whole sum: `(999+999) = 1998`, sometimes the minimum.
- A one-digit `l` forces `i = 0`, so `a = 1`.
- `12+34` gives `1(2+3)4 = 20`.
- Ties: any minimizing expression is accepted; the reference keeps the first (`<`, not `<=`).
- No zeros can appear, so leading-zero parsing is not a concern.
