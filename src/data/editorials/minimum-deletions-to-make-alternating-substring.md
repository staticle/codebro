A string `s` of `'A'` and `'B'` (`n <= 10^5`) supports two queries: flip one character, or report the minimum deletions that make `s[l..r]` alternating (no two adjacent characters equal), with up to `10^5` queries. The trap is recomputing over the range per query, which is `O(n q)` in the worst case; the key is that the answer is a count of adjacent equal pairs, which supports point updates and range sums.

## The key observation

A substring is alternating exactly when it contains no adjacent equal pair. Inside a maximal run of `L` equal characters, deletions leave the survivors adjacent to one another, so at most one may survive: the run costs `L - 1` deletions, which is precisely its number of adjacent equal pairs. Hence the answer for `[l, r]` is the count of indices `i` in `[l+1, r]` with `s[i] == s[i-1]`. Flipping position `j` changes only the two pairs `(j-1, j)` and `(j, j+1)`.

## Approach

The reference marks `bad[i] = 1` for every adjacent equal pair at index `i >= 1`, stores the marks in a binary indexed tree (at 1-based position `i + 1`), answers a type-2 query as `prefix(r+1) - prefix(l+1)`, and on a flip toggles `bad[j]` and `bad[j+1]` with point updates.

```text
bad[i] = 1 if s[i] == s[i-1] else 0, for i >= 1
BIT over bad
query [2, l, r]: return prefix(r+1) - prefix(l+1)
flip [1, j]:
    toggle bad[j],   BIT update at j+1
    if j+1 < n: toggle bad[j+1], BIT update at j+2
```

The BIT always mirrors the current `bad` array, so a prefix difference is exactly the number of equal adjacent pairs inside `(l, r]`, which by the run argument equals the minimum deletions: each pair forces at least one deletion and deleting one character per run attains the bound. A flip toggles exactly the pairs touching `j`, so the two updates keep `bad` exact.

## Complexity

- **Time:** `O((n + q) log n)` - build plus one BIT operation per query.
- **Space:** `O(n)` for the marks and the tree.

## Edge cases

- `l == r`: the pair range is empty, answer `0`.
- Flip at `j = 0` touches only `bad[1]`; flip at `j = n - 1` touches only `bad[n-1]`.
- Already-alternating substring: no marks inside, answer `0`.
- Whole string is one run of length `m`: answer `m - 1` for the full range.
- Repeatedly flipping the same position toggles its pairs back and forth correctly.