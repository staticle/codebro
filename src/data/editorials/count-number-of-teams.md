We count triples of indices `i < j < k` whose ratings are strictly increasing or strictly decreasing. Ratings are unique, so there are no ties to reason about. With `n <= 1000`, enumerating all triples is the naive trap: `C(1000, 3)` is about 1.66 * 10^8 triples, and each check is cheap but the constant makes it wasteful. The useful constraint is that a triple has a middle element, and the middle can be fixed while the left and right choices are counted independently - which brings the cost down to `O(n^2)`.

## Approach

For every index `j` treated as the middle soldier with rating `b`:

- Count `l`, the number of elements before `j` that are smaller than `b`. Since all earlier elements are distinct, `j - l` of them are larger.
- Count `r`, the number of elements after `j` that are larger than `b`. The remaining `n - j - 1 - r` are smaller.
- Increasing teams with middle `j`: `l * r` (smaller on the left, larger on the right).
- Decreasing teams with middle `j`: `(j - l) * (n - j - 1 - r)` (larger on the left, smaller on the right).
- Add both products to the answer.

Both reference solutions implement this double loop, the Python one using slices and sums, the C++ one using explicit inner loops.

```text
ans = 0
for j in 0..n-1:
    b = rating[j]
    l = count of rating[0..j-1] < b
    r = count of rating[j+1..n-1] > b
    ans += l * r
    ans += (j - l) * (n - j - 1 - r)
return ans
```

Every valid team has exactly one middle index, so summing over `j` counts each team once and never revisits it from another position. For a fixed `j`, an increasing team is determined by choosing any smaller left element and any larger right element; those choices are independent, giving `l * r` combinations, all of which are valid because `i < j < k` is automatic. The decreasing case is symmetric, and the four categories (smaller/larger on each side) partition all left-right pairs, so no team is counted twice. The two products are disjoint because they require opposite orderings.

## Complexity

- **Time:** `O(n^2)` - for each of `n` middles, the two scans together touch each other element once.
- **Space:** `O(1)` beyond the input - only counters are kept.

## Edge cases

- `n = 3` with a non-monotone triple, e.g. `[2,1,3]`: returns 0.
- Strictly increasing input: only the increasing product contributes; the result is `C(n, 3)`.
- Strictly decreasing input: all teams go through the decreasing product, again `C(n, 3)`.
- The answer for `n = 1000` is at most `C(1000, 3) = 166,167,000`, which fits a signed 32-bit integer, though the Python reference is unbounded anyway.
- Ratings are guaranteed unique; with duplicates the strict comparisons would need explicit tie handling.
