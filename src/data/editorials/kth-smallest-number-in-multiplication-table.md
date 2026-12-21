The multiplication table of size `m x n` contains the value $i \cdot j$ at cell $(i, j)$ for $1 \le i \le m$ and $1 \le j \le n$, and we need the $k$-th smallest value in that multiset. With $m, n \le 3 \cdot 10^4$ the table can hold $9 \cdot 10^8$ entries, so materializing and sorting it, or merging rows with a heap, is too slow. The naive trap is to build the table; the intended route is to binary search the answer by value.

## Approach

For a candidate value `v`, count how many table entries are at most `v`. Row `i` holds the multiples $i, 2i, \dots$, so it contributes $\min(\lfloor v/i \rfloor, n)$ entries. The total count is nondecreasing in `v`, and the $k$-th smallest value is the smallest `v` whose count reaches `k` - this stays exact with duplicates because every table cell counts as an entry.

Binary search that boundary over `v` in `[1, m*n]`:

```text
lo = 1, hi = m * n
while lo < hi:
    mid = floor((lo + hi) / 2)
    count = 0
    for i in 1 .. m:
        count += min(floor(mid / i), n)
    if count >= k: hi = mid
    else:          lo = mid + 1
return lo
```

For each row, the entries at most `mid` are exactly the first $\min(\lfloor mid/i \rfloor, n)$ multiples of `i`, so the sum is the exact number of cells at most `mid`. Let $v^*$ be the $k$-th smallest entry. If `mid < v^*` then fewer than `k` cells are at most `mid`; if `mid >= v^*` then at least `k` are. The predicate `count >= k` is therefore monotone and flips exactly at $v^*$, so the standard lower-bound binary search returns $v^*$.

## Complexity

- **Time:** `O(m log(m n))` - `O(log(m n))` iterations, each scanning `m` rows.
- **Space:** `O(1)`.

## Edge cases

- `k = 1` returns 1 and `k = m * n` returns `m * n`.
- `m = 1` or `n = 1`: the table is a single row or column.
- Duplicates such as 6 (from $2 \cdot 3$ and $3 \cdot 2$) are counted once per cell, which is correct for the multiset.
- Looping over the smaller dimension and using the larger one as the cap is a valid speedup, but the reference scans `m` rows directly.
