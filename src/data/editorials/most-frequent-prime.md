From every cell, walk each of the 8 directions, appending digits; every intermediate number along a path counts (for digits `1, 9, 1` the numbers `1`, `19`, `191` are all generated). Return the most frequent prime greater than 10, breaking ties by the largest value, or `-1` if none exists. The grid is at most `6 x 6`, so everything is small. The traps are counting only the longest number of a direction instead of all prefixes, allowing a direction change mid-path, or treating 1 as prime.

## Approach

- For each cell `(i, j)` and each direction `(di, dj)` in `{-1,0,1}^2` except `(0,0)`, walk while in bounds, building `v = v * 10 + mat[x][y]` one digit at a time.
- At every step, if `v > 10` and `v` is prime, increment its count in a hash map.
- Test primality by trial division up to `isqrt(v)`; paths are at most 6 digits long, so `v < 10^6` and this is fast.
- Scan the counts: keep the largest frequency, and on ties keep the larger prime.
- Return `-1` if the map is empty.

```text
count = {}
for i in 0 .. m - 1:
    for j in 0 .. n - 1:
        for di in -1 .. 1:
            for dj in -1 .. 1:
                if di == 0 and dj == 0: continue
                x, y, v = i + di, j + dj, mat[i][j]
                while x, y in bounds:
                    v = v * 10 + mat[x][y]
                    if v > 10 and is_prime(v):
                        count[v] += 1
                    x += di
                    y += dj

best = -1, bestCount = 0
for v, c in count:
    if c > bestCount or (c == bestCount and v > best):
        bestCount = c
        best = v
return best
```

The four nested loops enumerate every (start cell, direction) pair exactly once, and the walk generates every number obtainable from that start along that direction - each prefix of the path, in order. That is exactly the set the statement describes, since a path may not change direction and a number is generated at every step. Counting only primes above 10 applies the statement's restriction, and the final scan implements the required tie-break: maximum frequency first, then maximum value. If no counted prime exists, `best` stays `-1`.

## Complexity

- **Time:** `O(m n * 8 * D * sqrt(V))` with path length `D <= 6` and `V < 10^6`, which is tiny for a `6 x 6` grid.
- **Space:** `O(m n D)` for the distinct numbers and their counts.

## Edge cases

- A `1 x 1` grid holding `7`: the only number is 7, not greater than 10, answer `-1`.
- No prime greater than 10 anywhere: `-1`.
- Ties (e.g. 19 and 191 equally frequent): the larger value wins.
- Two-digit primes are included - the first appended digit already forms a two-digit number.
- Single-digit primes along a path are skipped by the `v > 10` check, but the same path's longer numbers still count.
- Grid digits are 1-9, so numbers never have leading zeros and `v` grows strictly.
