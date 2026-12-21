For every group size, assign the element with the smallest index that divides it, or `-1`. With up to `10^5` groups and elements, testing each group against each element is `O(n*m) = 10^10` comparisons - the trap. What saves us is that sizes are bounded by `10^5`: the answer for a size depends only on that value, not on which group asks, so it can be precomputed for every possible size at once.

## The key observation

Sweep elements in index order and mark multiples, like a sieve. The first element that reaches a value is the smallest-index divisor of it, so later elements never need to touch an already-marked value. If an element's own value is already marked, an earlier element divides it and therefore divides all of its multiples too, so the whole element can be skipped.

## Approach

- `mx = max(groups)`, `d = [-1] * (mx + 1)`.
- For each element `x` at index `j`: skip if `x > mx` or `d[x] != -1`.
- Otherwise, for every multiple `y = x, 2x, 3x, ... <= mx`, set `d[y] = j` if it is still `-1`.
- Answer each group with `d[groups[i]]`.

```text
mx = max(groups)
d = [-1] * (mx + 1)
for j, x in elements:
    if x > mx or d[x] != -1:
        continue
    for y = x; y <= mx; y += x:
        if d[y] == -1:
            d[y] = j
return [d[g] for g in groups]
```

After processing the first `j+1` elements, `d[y]` is the smallest index at most `j` of an element dividing `y`, or `-1` if none does. Initially all are `-1`. Processing `x` only fills unmarked multiples with `j`, and any marked multiple already had a smaller divisor, so the minimum is unchanged. Every unmarked multiple had no divisor among earlier elements while `x` divides it, so `j` becomes its true minimum. Skipping `x` when `d[x] != -1` is safe because a divisor of `x` divides every multiple of `x`, all of which are already marked; skipping `x > mx` is safe because no group is that large.

## Complexity

- **Time:** `O(mx log mx + n + m)` - the harmonic sum over multiples, with `mx <= 10^5`.
- **Space:** `O(mx)` for the table.

## Edge cases

- An element `1` marks every size up to `mx` with its index.
- Duplicate elements: only the first occurrence does any marking.
- A group size with no dividing element stays `-1`.
- Elements larger than every group are ignored.
- Groups need no deduplication - each lookup is independent.
