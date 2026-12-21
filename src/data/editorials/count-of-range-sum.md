Count subarrays whose sum lies in `[lower, upper]`. With $n \le 10^5$ and values up to $2^{31}$, enumerating subarrays is `O(n^2)` - too slow. Prefix sums turn a range sum into a difference of two prefix values: `S(i, j) = s[j+1] - s[i]`, so the task becomes counting pairs `i < j` with `lower <= s[j] - s[i] <= upper`. Rearranged, for each `s[j]` we need earlier prefix values in `[s[j] - upper, s[j] - lower]` - an order-statistics query. A sliding window is the naive trap here: negative values break monotonicity.

## Approach

Compute the prefix array `s` of length `n + 1`. The only values ever compared are prefix values, `prefix - lower` and `prefix - upper`, so collect all of those, sort and deduplicate into a coordinate array. A Fenwick tree (binary indexed tree) over these coordinates stores how many earlier prefix values fall at each rank: `update(rank, 1)` and `query(rank)` = number of inserted values with rank at most `rank`.

Process prefixes left to right. For the current `x`:

- `l = bisect_left(arr, x - upper) + 1` (first rank `>= x - upper`)
- `r = bisect_left(arr, x - lower) + 1` (so `query(r)` counts values `<= x - lower`)
- add `query(r) - query(l - 1)` to the answer
- insert `x`

```text
s = prefix sums with s[0] = 0
arr = sorted(unique([v for x in s for v in (x, x - lower, x - upper)]))
tree = Fenwick(len(arr))
ans = 0
for x in s:
    l = bisect_left(arr, x - upper) + 1
    r = bisect_left(arr, x - lower) + 1
    ans += tree.query(r) - tree.query(l - 1)
    tree.update(bisect_left(arr, x) + 1, 1)
return ans
```

When `x = s[j]` is processed, the tree contains exactly `s[0..j-1]`. The query counts inserted `y` with `x - upper <= y <= x - lower`, equivalent to `lower <= x - y <= upper`, i.e. exactly the subarrays ending at `j - 1`. Each subarray has one right endpoint and is counted once, so the total is exact. `s[0] = 0` is inserted on the first iteration (the query before it is empty), so subarrays starting at 0 are counted too.

## Complexity

- **Time:** `O(n log n)` - sorting `3(n + 1)` coordinates, then `n + 1` iterations of two queries and one update on a tree of height `O(log n)`.
- **Space:** `O(n)` for the prefix array, the coordinates and the tree.

## Edge cases

- `lower == upper`: counts exact-sum subarrays; the query interval collapses correctly.
- Single element inside the range, as in `[0], 0, 0`: `s = [0, 0]`, the second prefix queries `[0, 0]` and finds the inserted zero, answer `1`.
- Large values: prefix sums need 64-bit arithmetic (Java uses `long`), even though the answer fits in 32 bits.
- All zeros: every subarray qualifies, answer `n(n+1)/2`, which the constraints guarantee fits.
- Negative values: handled exactly, unlike a sliding window.
