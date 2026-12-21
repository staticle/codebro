The strings have length up to `10^5`, and we may swap any two characters at indices whose difference is even. Can `s1` be transformed into `s2`? Sorting both strings and comparing is tempting - but it is wrong: equal global character counts are not sufficient, as `"abe"` and `"bea"` show (`false` despite matching counts). The trap is ignoring that a swap never changes the parity of an index.

## The key observation

If `j - i` is even, then `i` and `j` have the same parity. So every operation permutes characters within one parity class, and the two classes - even indices and odd indices - never exchange anything. Conversely, any two same-parity indices can be swapped directly, and transpositions generate every permutation of a class. Hence `s1` can be made equal to `s2` exactly when, for both parities, the multiset of characters of `s1` at those positions equals that of `s2`.

## Approach

Count characters per parity class and cancel the two strings against each other: for each index `i`, increment the counter for `(i mod 2, s1[i])` and decrement the counter for `(i mod 2, s2[i])`. The strings are transformable exactly when every counter is zero. The reference's Python version expresses the same test with `Counter(s1[::2]) == Counter(s2[::2])` and the analogous comparison on the odd slices.

```text
cnt[2][26] = 0
for i in 0..n-1:
    cnt[i % 2][s1[i] - 'a'] += 1
    cnt[i % 2][s2[i] - 'a'] -= 1
for p in {0, 1}:
    for c in 0..25:
        if cnt[p][c] != 0:
            return false
return true
```

Necessity: each swap exchanges two equal-parity positions, so the per-class multiset is invariant, and `s1 == s2` at the end would force the per-class counts to match from the start. Sufficiency: if the per-class multisets match, there is a permutation of the even positions carrying `s1`'s even characters onto `s2`'s, and one for the odd positions; each permutation decomposes into transpositions, and each transposition is exactly one legal swap because both indices share a parity. Applying them yields `s2`.

## Complexity

- **Time:** `O(n + 26)` - one pass over the strings and a fixed-size check.
- **Space:** `O(1)` - a `2 x 26` counter table (the slice-based Python version uses `O(n)` temporary strings).

## Edge cases

- `n = 1`: no swap is possible, so the strings must already be equal - and the parity classes are singletons, so the counters catch that.
- Odd `n`: the even class has one more slot than the odd class.
- `"abcdba"` versus `"cabdab"`: true - both classes match.
- `"abe"` versus `"bea"`: false - the even class of the first is `{a, e}`, of the second `{b, a}`; the odd classes are `b` and `e`.
- Duplicate characters are handled by counting rather than set comparison.
- Either string may need to change; the operation is allowed on both.
