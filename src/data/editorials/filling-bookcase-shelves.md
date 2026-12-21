Books must be placed in the given order on shelves of width `shelfWidth`; each book has a thickness and a height, and every shelf's height is the tallest book on it. Minimize the total height. With `n <= 1000`, an $O(n^2)$ dynamic program is comfortable.

The naive trap is greedy: keep adding books while they fit. Example 1 breaks it - the second book (height 3) is better moved to the next shelf so the first shelf stays height 1. The choice is not local: which books share the last shelf depends on the whole prefix, so the right state is "the minimum height for the first `i` books".

## Approach

Let `f[i]` be the minimum total height for books `0..i-1`, with `f[0] = 0`. For each `i`, try every possible last shelf:

1. Start with the last shelf holding only book `i-1`: `w = thickness`, `h = height`, and `f[i] = f[i-1] + h`.
2. Extend it backwards: for `j` from `i-1` down to `1`, add book `j-1`'s thickness; if `w > shelfWidth`, stop; otherwise update `h = max(h, books[j-1].height)` and `f[i] = min(f[i], f[j-1] + h)`.
3. Return `f[n]`.

```text
minHeightShelves(books, shelfWidth):
    n = length(books)
    f = [0] * (n + 1)
    for i in 1..n:
        w, h = books[i-1]
        f[i] = f[i-1] + h
        for j in i-1 down to 1:
            w += books[j-1].thickness
            if w > shelfWidth: break
            h = max(h, books[j-1].height)
            f[i] = min(f[i], f[j-1] + h)
    return f[n]
```

The last shelf of any valid arrangement holds a contiguous suffix `j..i-1` (books keep their order), has height `max(h_j..h_{i-1})`, and everything above it is an arrangement of the first `j-1` books whose height is at least `f[j-1]`. So every arrangement costs at least `f[j-1] + h` for the `j` matching its last shelf, and every such `j` is realizable by taking an optimal prefix arrangement plus that shelf. Hence `f[i]` is their minimum, and induction from `f[0] = 0` makes `f[n]` optimal.

## Complexity

- **Time:** $O(n^2)$ worst case - for each `i` the inner loop walks back at most `i` books (and breaks once the shelf overflows).
- **Space:** $O(n)$ for the DP array.

## Edge cases

- One book - the answer is its height.
- Every book exactly `shelfWidth` wide - one book per shelf, the sum of heights.
- All books fit on one shelf - the answer is the maximum height.
- A tall book dominates its shelf's height, so neighbours that fit share it at no height cost.
- Equal heights - grouping decisions only affect widths.
- `n = 1000` with tiny thickness - the full quadratic inner loop runs, still fine.
