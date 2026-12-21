The grid is `m x n` with both dimensions even and at most 50, and `k` can be `10^9`. Rotating a layer once moves every element to the adjacent position counter-clockwise. The naive trap is simulating one rotation at a time over the whole grid: `10^9` steps times 2500 cells is far too much. The constraint that matters is that layers are independent and each layer is a cycle: rotating it `length` times returns it exactly to the start, so only `k mod length` matters, and one rotation is just a cyclic shift of the layer's cells.

## Approach

For each layer `p = 0, 1, ...` up to `min(m, n) / 2`:

1. Walk the layer clockwise starting at the top-left cell: top row left to right (excluding the last column), right column top to bottom (excluding the last row), bottom row right to left (excluding the first column), left column bottom to top (excluding the first row). This enumerates every cell of the layer exactly once.
2. Let `L` be that count and `shift = k mod L`; if `shift` is 0 the layer is unchanged.
3. Replace the list with `ring[shift:] + ring[:shift]`.
4. Write the list back walking the same clockwise order.

```text
for p in 0 .. min(m,n)/2 - 1:
    ring = layer p cells in clockwise order
    L = length(ring)
    shift = k mod L
    if shift == 0: continue
    ring = ring[shift:] + ring[:shift]
    write ring into layer p in the same clockwise order
```

The clockwise order is a cyclic sequence: position `t+1` is the cell one step clockwise from position `t`, which is exactly where an element goes after one counter-clockwise rotation. So after one rotation the element originally at `t` sits at `t-1 (mod L)`, and after `shift` rotations the element at `t` is the original `(t+shift) mod L` - precisely the left-shifted list. Writing back by index therefore implements exactly `k mod L` rotations, and since `k mod L` and `k` differ by full turns around the cycle, the result equals `k` rotations. Layers share no cells, so handling each independently composes to the whole grid.

## Complexity

- **Time:** `O(m * n)` - each cell is read and written once.
- **Space:** `O(max(m, n))` for the largest ring.

## Edge cases

- `k` a multiple of a layer's length: that layer is untouched.
- `2 x 2` grid: one ring of four cells; `k = 1` turns `[[40,10],[30,20]]` into `[[10,20],[40,30]]`.
- Non-square grids: the loop stops at `min(m, n) / 2`; because both dimensions are even there is no leftover middle row or column.
- `k = 10^9`: the modulo keeps the shift small.
- Every ring has length at least 4 here, so the modulo is always safe.
