An echo substring is a non-empty even-length substring of `text` that equals `a + a` for some half `a`. With `n ≤ 2000`, enumerating all $O(n^2)$ substrings and comparing halves character by character costs $O(n^3)$ - around eight billion comparisons at the limit - and storing the matching strings to deduplicate them adds more. The observation that saves the day: an echo substring is completely determined by its half, so it suffices to detect equal halves and deduplicate the halves themselves.

## Approach

The reference uses polynomial rolling hashes to compare halves in $O(1)$ and a set to deduplicate.

1. Fix base `131`. Python hashes modulo $10^9+7$; C++ and Java let unsigned 64-bit overflow do the work.
2. Build prefix hashes $h[1..n]$ and powers $p[0..n]$, with $h[i+1] = h[i] \cdot \text{base} + (c_i - \text{'a'} + 1)$.
3. Define `get(l, r) = h[r] - h[l-1] \cdot p[r-l+1]` for 1-indexed inclusive ranges.
4. For every start `i`, walk the end `j` from `i+1` upward in steps of 2, so the length `j-i+1` is even. Let `k = (i+j) >> 1` be the midpoint.
5. Compare `get(i+1, k+1)` with `get(k+2, j+1)`. If they match, the substring is `a + a`, so insert the hash of `a` into a set.
6. Return the size of the set.

```text
build h[1..n], p[0..n]
get(l, r) = h[r] - h[l-1] * p[r-l+1]
seen = empty set
for i = 0 .. n-2:
    for j = i+1, i+3, ... < n:
        k = (i + j) / 2
        left  = get(i+1, k+1)
        right = get(k+2, j+1)
        if left == right:
            seen.add(left)
return size(seen)
```

For a fixed pair `(i, j)` of even length, `k` splits the substring into two equal-length halves, and hash equality certifies (modulo collisions) that they are equal. Conversely, every echo substring has even length and its midpoint pair is enumerated. The set stores the hash of the half rather than of the whole substring: distinct halves give distinct echoes, while the same half occurring at different positions gives the same substring, so deduplicating halves is exactly deduplicating echoes. Every echo is found at least once, so the set size equals the number of distinct echoes.

## Complexity

- **Time:** `O(n^2)` - `O(n^2)` even-length substrings, each compared in `O(1)`.
- **Space:** `O(n)` for the hash arrays plus the set of distinct halves, `O(n^2)` worst case.

## Edge cases

- `n = 1`: no even substring, so `0`.
- `"aaaa"`: the echoes are `"aa"` and `"aaaa"` - the set collapses the three occurrences of `"aa"`.
- Odd-length substrings can never be `a + a`.
- Hash collisions could undercount; 64-bit overflow makes the probability negligible.
- Lowercase letters map to positive codes, so the hash of a half is unambiguous.
