Apply `m` replacements to an array of `n` distinct values: operation `[x, y]` replaces the current occurrence of `x` with `y`, where `x` exists and `y` does not at that moment. Return the final array. With `n, m` up to `10^5`, the naive trap is scanning the array for `x` on every operation - `O(n m)` is `10^{10}` - or physically deleting and reinserting entries in a list.

## The key observation

Because values are distinct, the array is just a set of values with positions, and a replacement never moves anything: `x` and `y` swap labels at one fixed index. So keep a map from value to index. When `x` becomes `y`, update the array at `x`'s index and register `y` at the same index. There is no need to erase `x`: a stale entry is harmless as long as every value that currently exists maps correctly, and each operation both preserves that property and overwrites the entry of `y` if `y` was ever seen before.

## Approach

- Build `d[value] = index` for the initial array.
- For each `[x, y]`: set `nums[d[x]] = y`, then `d[y] = d[x]`.
- Return `nums`.

```text
d = {value: index for index, value in nums}
for x, y in operations:
    i = d[x]
    nums[i] = y
    d[y] = i
return nums
```

The invariant is that for every value present in `nums`, `d[value]` is its index. It holds initially by construction. During an operation, `x` is guaranteed present, so `d[x]` is its true index; writing `y` there makes `y` present and `d[y] = d[x]` records its position, while `x` leaves the array entirely (all values distinct, so no other copy remains). Entries for absent values may be stale, but they are never consulted: an operation's source always exists, and if a value is reintroduced later its entry is overwritten at that moment. Hence every operation maintains the invariant and the final array is exactly the result of the replacements.

## Complexity

- **Time:** `O(n + m)` expected - one hash lookup and two hash updates per operation.
- **Space:** `O(n)` for the map.

## Edge cases

- Chained replacements such as `[1, 3]` then `[3, 2]`: the second operation reads the updated entry for `3`, giving the correct final value `2`.
- A value removed earlier and later reintroduced as `y`: `d[y]` is overwritten with the fresh index.
- `n = 1`: the single slot just changes label.
- Operation values up to `10^6`: a hash map handles them; a direct array would also fit but is unnecessary.
- `y` can never collide with an existing value, so no index ever needs to hold two values.
