Given equal-length `arr1` and `arr2`, maximize `|arr1[i] - arr1[j]| + |arr2[i] - arr2[j]| + |i - j|` over all index pairs. Length can reach 40000, so scanning all pairs is about 1.6 billion comparisons - too slow. The expression looks non-linear, but each absolute value is either its argument or its negation, and that is the whole trick.

## Approach

- Use `|x| = max(x, -x)`. Expanding the first two absolute values leaves four sign patterns: `(a, b)` in `{(1,1), (1,-1), (-1,1), (-1,-1)}`.
- For a fixed pattern define `v(i) = a*arr1[i] + b*arr2[i] + i`. Then `a*(arr1[i]-arr1[j]) + b*(arr2[i]-arr2[j]) + (i-j) = v(i) - v(j)`.
- The `|i - j|` term needs no sign enumeration: pairs are ordered, so running over both orders covers `i - j` and `j - i`.
- For each pattern, sweep once tracking `mx = max v(i)` and `mi = min v(i)`, and update the answer with `mx - mi`.
- Return the best over the four patterns.

```text
ans = -infinity
for (a, b) in [(1,1), (1,-1), (-1,1), (-1,-1)]:
    mx = -infinity
    mi = infinity
    for i in 0 .. n-1:
        v = a * arr1[i] + b * arr2[i] + i
        mx = max(mx, v)
        mi = min(mi, v)
        ans = max(ans, mx - mi)
return ans
```

For any pair `(i, j)` and any signs, `v(i) - v(j)` is one of the expansions of the expression (the third term is always `i - j`, and `|i - j| >= i - j`), so every `mx - mi` is at most the true optimum - the algorithm never overestimates. Conversely, take an optimal pair and choose `a` and `b` as the signs of the two differences (either sign on a zero). For that pattern `v(i) - v(j)` equals the optimum, and `mx - mi` is at least it. The two bounds meet, so the answer is exact.

## Complexity

- **Time:** `O(n)` - four linear passes.
- **Space:** `O(1)`.

## Edge cases

- `n == 2`: the only pair is considered through every pattern.
- Negative values: the sign patterns handle both directions; no sorting is needed.
- `i == j` is allowed and contributes 0; it never beats a positive answer.
- Ties or duplicates: `mx` and `mi` may come from the same index, giving 0, which is harmless.
- Magnitudes: `a*arr1[i]` is at most `10^6` and `i` at most 40000, so values fit comfortably in 32-bit.
