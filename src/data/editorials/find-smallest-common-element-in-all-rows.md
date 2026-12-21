An `m x n` matrix has strictly increasing rows. Find the smallest value that appears in every row, or `-1` if none does. With `m, n <= 500` and values up to `10^4`, the naive traps are checking every candidate of the first row against all other rows with linear scans (`O(m n^2)`) or intersecting row sets pairwise; another trap is returning the first value whose count reaches `m` without justifying why it is the smallest.

## Approach

Count occurrences per value. Scan every row and every value, incrementing a counter; when a value's count reaches `m`, return it immediately. Because each row is strictly increasing, a value occurs at most once per row, so its count is exactly the number of rows containing it. The Java reference uses a fixed array of size 10001; Python uses a `Counter`.

```text
cnt = array of zeros over the value range
for row in mat:
    for x in row:
        cnt[x] += 1
        if cnt[x] == m:
            return x
return -1
```

A value can reach count `m` only after being seen in all `m` rows, which - since each row contributes at most one - can only happen while scanning the last row. Let `x` be the first value that reaches `m`, and suppose some common value `y < x` existed. `y` appears in every row, so before the last row its count is `m - 1`; inside the last row, sorted order places `y` before `x`, so `y` would reach `m` first - contradicting that `x` was first. Hence `x` is the smallest common value. If the scan ends without any value reaching `m`, no value is common and `-1` is correct.

## Complexity

- **Time:** `O(m * n)` - every entry is visited once.
- **Space:** `O(V)` for the counters, where `V <= 10^4` is the value range (a fixed bound, so effectively constant).

## Edge cases

- A single row: returns its first element, which is the smallest value common to the only row.
- No common value: the scan finishes and returns `-1`.
- Rows of different lengths are allowed - only membership matters.
- Duplicate values across rows are exactly what the counter tracks; duplicates within a row cannot occur because rows are strictly increasing.
- Values are at least 1 and at most `10^4`, so a counting array indexed by value is safe.
