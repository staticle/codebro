A cinema has `n` rows of ten seats. Given the reserved seats, assign as many four-person groups as possible, where a group needs one of the blocks `2-5`, `4-7`, `6-9` fully free in a single row. Since `n` can be $10^9$ but `reservedSeats` at most $10^4$, the solution must iterate over reservations, not rows.

## The key observation

A row with no reservations fits two groups (`2-5` and `6-9`). Seats `1` and `10` belong to no block, so reserving them changes nothing. Only rows that appear in `reservedSeats` can host fewer than two groups, so compress each such row into a 10-bit mask and handle the rest with arithmetic.

## Approach

1. For each reservation `[row, seat]`, set bit `10 - seat` in that row's mask, OR-ing multiple reservations together.
2. Start with `(n - number of reserved rows) * 2` groups from untouched rows.
3. Represent the blocks as masks: `2-5` = `0b0111100000`, `6-9` = `0b0000011110`, `4-7` = `0b0001111000`. For each reserved row, try the blocks in the order left, right, middle: if the block shares no bit with the row mask, allocate it (OR it into the mask) and add one group.

```text
d = {}
for (row, seat) in reservedSeats:
    d[row] |= 1 << (10 - seat)
left   = 0b0111100000
right  = 0b0000011110
middle = 0b0001111000
ans = (n - len(d)) * 2
for mask in d.values():
    for block in (left, right, middle):
        if mask & block == 0:
            mask |= block
            ans += 1
return ans
```

A row can host at most two groups, and the only disjoint pair is left plus right - the middle block overlaps both. Trying left, then right, then middle is therefore safe: it takes an outer block whenever one is free, and an outer block never blocks a group that could otherwise be added. The count per row ends up 2 when left and right are both free, 1 when any block is free, and 0 otherwise - exactly that row's maximum.

## Complexity

- **Time:** $O(r)$ expected, $r = |reservedSeats|$ - one hash-map pass plus three constant-time mask tests per reserved row.
- **Space:** $O(r)$ for the row-to-mask map.

## Edge cases

- Reservations only in seats `1` or `10`: no block bit is touched, so the row still fits two groups.
- Several reservations in one row: OR-ed into a single mask.
- Every row reserved: the base term is zero and only per-row counts remain.
- `n = 1`: a single row, with an answer between 0 and 2.
