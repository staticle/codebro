A value is special when it occurs exactly three times and the three indices are equally spaced. With `n <= 100`, the tempting approach is three nested loops over index triples, or rescanning the array for every value - quadratic or worse, and full of duplicate-index bookkeeping. Grouping indices per value in one pass reduces the check to a single arithmetic identity.

## Approach

- Build a map from value to the list of its indices, appending while scanning left to right (so each list is increasing).
- For each list `pos`: if `len(pos) == 3` and `pos[0] + pos[2] == 2 * pos[1]`, count it.
- Return the count.

```text
g = empty map from value to list
for i, x in nums:
    g[x].append(i)
ans = 0
for pos in g.values():
    if len(pos) == 3 and pos[0] + pos[2] == 2 * pos[1]:
        ans += 1
return ans
```

For a value with exactly three occurrences the collected positions are `i1 < i2 < i3`, and equal spacing means `i2 - i1 == i3 - i2`, which rearranges to `i1 + i3 == 2 * i2`. Values with a different number of occurrences fail the length test first and are never counted. Each distinct value is one map key, so every value is tested exactly once and the total counts distinct special integers, as required.

## Complexity

- **Time:** `O(n)` expected - one pass to group, then each index is examined once.
- **Space:** `O(n)` for the map of index lists.

## Edge cases

- `[8,8,8,8]`: four occurrences - not special, exactly three is required.
- `[8,6,6,8,8]`: `8` occurs at 0, 3, 4 - three times but not equally spaced.
- `[1,8,1,5,1,5,8,5]`: `1` at 0, 2, 4 and `5` at 3, 5, 7 are special; `8` occurs twice.
- Three equal values in a row: special (gaps of 1).
- `n = 3`: special exactly when all three elements are equal.
- Gaps 1 and 2: not special, since `i1 + i3 != 2 i2`.
