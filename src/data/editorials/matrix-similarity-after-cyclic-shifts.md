We apply `k` rounds of alternating shifts - even rows left, odd rows right - and ask whether the matrix ends up unchanged. Simulating the rounds is `O(k * m * n)`, which is small here but pointless: `k` shifts of a row of length `n` are just `k % n` shifts, and after that many shifts a row maps position `j` to `(j + k) % n` (even) or `(j - k) % n` (odd). So we can check each cell against the entry that would land there, in `O(m * n)` and without touching the matrix.

## Approach

- Reduce `k` modulo the row length `n`.
- For every cell `(i, j)`: after `k` left shifts an even row puts the old entry `(j + k) % n` at `j`; after `k` right shifts an odd row puts the old entry `(j - k) % n` at `j`.
- Return `false` as soon as one cell differs from its source.
- If all cells match, every row is unchanged, so return `true`.

```text
k = k mod n
for i in 0..m-1:
    for j in 0..n-1:
        if i is odd and mat[i][j] != mat[i][(j + k) mod n]:
            return false
        if i is even and mat[i][j] != mat[i][(j - k + n) mod n]:
            return false
return true
```

One shift moves an even row's entry from `j` to `j-1` and an odd row's entry from `j` to `j+1`; composing `k` times gives the formulas above, because rotations add modulo `n`. A matrix is unchanged after the process exactly when every row is unchanged, and each row is unchanged exactly when every cell equals its source. The code compares an odd row with `(j + k) mod n` rather than `(j - k) mod n`, which is equivalent: requiring `mat[j] == mat[(j - k) mod n]` for all `j` and requiring `mat[j] == mat[(j + k) mod n]` for all `j` are the same statement after reindexing. So the return value is exactly the answer.

## Complexity

- **Time:** `O(m * n)` - each cell is checked once.
- **Space:** `O(1)` extra.

## Edge cases

- `k` a multiple of `n`: every row returns to itself, answer `true`.
- `n = 1`: any `k` is a no-op, answer `true`.
- All entries equal: `true` regardless of shifts.
- `k > n` is handled by the reduction (and by the modulo arithmetic itself).
- A single row: only its parity decides the shift direction.
