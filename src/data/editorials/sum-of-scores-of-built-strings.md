The string is built by prepending, so the string of length `i` is exactly the suffix `s[n-i..]`. The score of that suffix is its longest common prefix with the full `s`, and the answer is the sum over all lengths. Comparing each suffix with `s` directly is `O(n^2)` in the worst case (think `"aaaa..."`), too slow for `n = 10^5`. The key is that these longest common prefixes are precisely what the Z-array measures.

## Approach

Compute the Z-array: `z[j]` is the length of the longest common prefix of `s` and the suffix starting at `j`. The suffix of length `i` starts at `n-i`, so its score is `z[n-i]` for `i < n`, and `n` for `i = n`. The answer is therefore `n + z[1] + ... + z[n-1]`. The Z-array itself is computed in one pass using a box `[l, r]`, the rightmost interval (other than the prefix itself) known to match the prefix of `s`.

```text
z = [0] * n
l = r = 0
for i = 1 to n-1:
    if i <= r:
        z[i] = min(r - i + 1, z[i - l])
    while i + z[i] < n and s[z[i]] == s[i + z[i]]:
        z[i] += 1
    if i + z[i] - 1 > r:
        l, r = i, i + z[i] - 1
return n + sum(z)
```

The invariant is that `[l, r]` is the rightmost interval such that `s[l..r]` equals `s[0..r-l]`. If `i <= r`, position `i` lies inside a copy of the prefix, so `s[i..]` matches `s[i-l..]` for at least `r-i+1` characters; `z[i-l]` is already known, and the true match is at least the minimum of the two, capped at the box edge. The `while` loop then extends past the box to the exact value - it never overestimates, because every character inside the box was already verified to match. Finally, `z[0]` is conventionally 0 and the length-`n` score is added separately as `n`.

## Complexity

- **Time:** `O(n)` - the `while` loop only runs when it advances `r`, which moves monotonically to the right.
- **Space:** `O(n)` for the Z-array.

## Edge cases

- `n = 1`: returns 1.
- All characters equal: every suffix matches fully, giving `n(n+1)/2`, which exceeds 32 bits at `n = 10^5` (about `5 * 10^9`).
- Periodic strings such as `"ababab"`: box reuse keeps the scan linear.
- `z[0]` is never read; it stays 0.
