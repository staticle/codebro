An index `i` is good if some substring of `s` ending at `i` equals the decimal representation of `i`. With `n` up to 10^5, testing all substrings against all index representations is quadratic; the saving is that the candidate substring is forced.

## The key observation

A substring equal to `str(i)` has exactly `len(str(i))` characters and must end at `i`, so its start is pinned: `i + 1 - len(str(i))`. Each index has exactly one candidate to test, and that window always lies inside the string - for `i < 10` it is the single character at `i`, and for larger `i` the digit count `k` grows far slower than `i`, so `i + 1 - k` stays non-negative.

## Approach

For each index, format `i` as a decimal string, take the same-length window ending at `i`, and compare the two.

```text
ans = []
for i in 0..len(s)-1:
    t = str(i)
    k = len(t)
    if s[i + 1 - k : i + 1] == t:
        ans.append(i)
return ans
```

The comparison is both necessary and sufficient: any good index must have its pinned window match `str(i)`, since a matching substring is unique by length and endpoint; and if the window matches, that substring exists and ends at `i`, so the index is good. No other window can represent `i`, so nothing is missed. Indices are appended in increasing order by construction.

## Complexity

- **Time:** `O(n * D)`, where `D <= 6` is the maximum number of decimal digits when `n = 10^5` - effectively linear.
- **Space:** `O(n)` for the output list.

## Edge cases

- `s[0] == '0'`: index 0 is always good, since `str(0)` is `"0"`.
- Multi-digit indices need their exact digit run immediately before them, e.g., `"11"` ending at index 11 and `"12"` ending at index 12.
- The lookback start `i + 1 - len(str(i))` is in range for every valid index, so no index is skipped for boundary reasons.
- `"12345"`: no index equals its own representation's suffix, so the result is empty.
- The window must match in full; a partial overlap of the representation's digits does not count.
