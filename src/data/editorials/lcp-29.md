A `num × num` stage is filled in a clockwise inward spiral starting at the top-left with the instrument numbers `1..9` repeating, and we must return the number at `[xPos, yPos]`. The constraint that decides the algorithm is `num <= 10^9`: the matrix has up to $10^{18}$ cells, so generating it is impossible. The naive trap is to simulate the spiral layer by layer anyway, or to locate the ring without accounting for where inside the ring the cell sits.

## The key observation

The cell lies on ring `layer = min(xPos, yPos, num-1-xPos, num-1-yPos)`, its distance to the nearest border. Every earlier ring is complete, so the number of cells before this ring is the perimeter $\sum_{t=0}^{layer-1} 4(num-2t-1) = 4 \cdot layer \cdot (num-layer)$. Since colors repeat with period 9 starting at 1, the first cell of the ring has color `(that count) % 9 + 1`. Inside the ring, of side length `side = num - 2*layer`, the cell is just an offset along the top edge, right edge, bottom edge, or left edge, in that order.

## Approach

```text
layer = min(xPos, yPos, num-1-xPos, num-1-yPos)
side = num - 2*layer
start = (4*(num-1)*layer - 4*layer*(layer-1)) % 9 + 1
if xPos == layer:               offset = yPos - layer
elif yPos == num-layer-1:       offset = side - 1 + xPos - layer
elif xPos == num-layer-1:       offset = 2*side - 2 + num-layer-1 - yPos
else:                          offset = 3*side - 3 + num-layer-1 - xPos
return (start - 1 + offset) % 9 + 1
```

The second form of the perimeter, $4(num-1)layer - 4 \cdot layer(layer-1)$, is the same sum expanded; both fit a signed 64-bit integer for `num` up to $10^9$. The checks must stay in this order: a corner satisfies two conditions, and the spiral visits it on the earlier edge.

Each cell belongs to exactly one ring, and within a ring to exactly one edge once corners are assigned by the check order. The offset counts cells clockwise from the ring's top-left corner, which is precisely the spiral order, and `start` is the color at offset 0. Adding the offset and reducing modulo 9 therefore gives the color actually written in that cell.

## Complexity

- **Time:** $O(1)$ - a fixed number of arithmetic operations.
- **Space:** $O(1)$.

## Edge cases

- `num = 1`: `layer = side = 0`, offset 0, answer 1.
- Corners: the ordered checks assign them to the top, right, or bottom edge exactly as the spiral does.
- The center cell of an odd board: still handled by the top-edge branch when it is on its ring's top row.
- `xPos` is the row and `yPos` the column - swapping them changes the answer.
- Very large `num`: use 64-bit arithmetic for the perimeter; 32-bit overflows.
- Even `num`: the innermost ring has side 2, so no single-cell center exists.
