A value is special when it occurs at least three times and every gap between consecutive occurrences is equal. `n` grows to `10^5` and values to `10^9`, so the version-I shortcut (exactly three occurrences) no longer applies, and pairwise or triple checks per value would be quadratic. Values must be grouped with a hash map, and each group verified in time linear in its size.

## Approach

- Group indices per value in one left-to-right pass; each list is increasing.
- For each list with at least three entries, take the first gap `d = pos[1] - pos[0]` and compare every consecutive gap `pos[i] - pos[i-1]` against `d`.
- Count the lists that pass.

```text
g = empty map from value to list
for i, x in nums:
    g[x].append(i)
ans = 0
for pos in g.values():
    if len(pos) < 3: continue
    d = pos[1] - pos[0]
    ok = true
    for i in 1..len(pos)-1:
        if pos[i] - pos[i-1] != d: ok = false; break
    if ok: ans += 1
return ans
```

The indices of a value are collected in increasing order, so each list is exactly `i1 < i2 < ... < im`. "All occurrences equally spaced" says the list is an arithmetic progression, and checking each consecutive difference against the common value `d` is equivalent. Lists shorter than three cannot be equally spaced in the required sense and are skipped. Each value is one map entry, so the count is over distinct values.

## Complexity

- **Time:** `O(n)` expected - grouping is one pass; the verification touches each index at most twice overall.
- **Space:** `O(n)` for the map and its index lists.

## Edge cases

- `[8,8,8,8]`: four occurrences spaced by 1 - special here, unlike version I.
- `[8,6,6,8,8]`: `8` at 0, 3, 4 has gaps 3 and 1 - not special.
- `[1,8,1,5,1,5,8,5]`: `1` at 0, 2, 4 and `5` at 3, 5, 7 are special; `8` has only two occurrences.
- Exactly three occurrences: the check reduces to the single-gap test of version I.
- Values up to `10^9`: a hash map is required, a value-indexed array is impossible.
- A list like 0, 2, 4, 7 fails on the last gap even though the first two match.
