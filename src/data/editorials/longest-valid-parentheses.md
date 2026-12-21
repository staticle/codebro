Given a string of `(` and `)`, return the length of the longest substring that is well-formed: every prefix has at least as many `(` as `)`, and the totals are equal. The naive fix-each-start scan runs in `O(n^2)`, which is too slow for `n = 3 * 10^4`. The useful state is not "balance so far" - the balance alone cannot tell where the current valid run began - but "the longest valid substring that ends exactly here", which can be computed from earlier entries of the same table.

## Approach

Let `f[i]` be the length of the longest valid substring ending at position `i` (1-based). Any valid substring ends with `)`, so `f[i] = 0` when `s[i-1] == '('`.

For `s[i-1] == ')'`, look at the character it matches:

- If `s[i-2] == '('`, the pair `()` is valid and can extend the valid substring ending at `i-2`: `f[i] = f[i-2] + 2`.
- Otherwise, the `)` at `i` must close a `(` that sits just before the valid block ending at `i-1`. That block has length `f[i-1]`, so it starts at `i - f[i-1]`; the candidate `(` is at `j = i - f[i-1] - 1`. If `j > 0` and `s[j-1] == '('`, then `f[i] = f[i-1] + 2 + f[j-1]` - the inner block, the pair, and whatever valid block ends just before the `(`.

```text
f = array of n+1 zeros
for i from 1 to n:
    if s[i-1] == ")":
        if i > 1 and s[i-2] == "(":
            f[i] = f[i-2] + 2
        else:
            j = i - f[i-1] - 1
            if j > 0 and s[j-1] == "(":
                f[i] = f[i-1] + 2 + f[j-1]
return max(f)
```

The induction is on `i`. For `i` ending in `)`, the matching `(` of any valid substring ending at `i` is determined: everything after it up to `i-1` is valid. If that `(` is at `i-1`, the recurrence is `f[i-2] + 2`, maximal by induction. Otherwise the middle is a valid substring ending at `i-1`, so its length is at most `f[i-1]`; the only `(` that can match `i` while the middle is valid is the one immediately before the *longest* such block - any shorter block would leave a `)` (the end of the maximal block) between the `(` and `i`, which cannot be balanced. Hence taking `f[i-1]` loses nothing, and adding `f[j-1]` captures the optional valid block before the pair. The answer is the maximum over all ends.

## Complexity

- **Time:** `O(n)` - one pass, `O(1)` work per position.
- **Space:** `O(n)` for the table.

## Edge cases

- Empty string: the table is all zeros and the answer is `0`.
- All `(` or all `)`: no valid substring, answer `0`.
- `"(()"`: the valid `"()"` at the end has length 2.
- `")()())"`: the run `"()()"` has length 4; the leading and trailing unmatched `)` reset the count.
- Nested and concatenated forms such as `"(())()"` are handled by the `f[j-1]` extension.
