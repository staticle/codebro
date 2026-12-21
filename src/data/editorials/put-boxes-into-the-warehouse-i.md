Unit-width boxes are pushed into a warehouse from the left. A box can occupy room `j` only if it is no taller than every room from `0` to `j`, since it must pass through all of them; a short room blocks that box and everything behind it. Boxes may be reordered. Return the maximum number of boxes that fit. With up to `10^5` boxes and rooms, the trap is comparing a box only with the room it lands in, or simulating insertion orders instead of reasoning about capacities.

## Approach

- Compute `left[i] = min(warehouse[0..i])`: the effective capacity of room `i` for a box arriving from the left. The raw `warehouse[i]` ignores rooms in front of it.
- Sort the boxes ascending.
- Use two pointers: `i` over boxes, `j` from `n-1` down over rooms.
- While `j >= 0` and `left[j] < boxes[i]`, decrement `j`: this box, and every larger one, cannot fit in those rooms.
- If `j < 0`, stop. Otherwise place the box, increment `i`, and decrement `j`.
- Return `i`, the number placed.

```text
left[0] = warehouse[0]
for i = 1 to n-1: left[i] = min(left[i-1], warehouse[i])
sort boxes ascending
i = 0; j = n-1
while i < len(boxes):
    while j >= 0 and left[j] < boxes[i]: j -= 1
    if j < 0: break
    i += 1; j -= 1
return i
```

The array `left` is non-increasing, so the rooms that can hold a given box form a prefix. If an assignment puts a smaller box farther left than a bigger box, swapping them stays valid: the bigger box moves left where capacity only grows, and the smaller box moves right into a room that held the bigger one. Hence some optimal assignment matches boxes in ascending order to rooms from right to left. The greedy constructs exactly such a matching; when it skips a room it only skips rooms that cannot hold the current box or any later, larger one, so stopping is forced and the number placed is maximal.

## Complexity

- **Time:** `O(b log b + n)` - sorting the boxes dominates, then a single pass over rooms.
- **Space:** `O(n)` for the prefix-minimum capacities.

## Edge cases

- One room: at most one box fits, if it is short enough.
- A box exactly as tall as a room fits (the comparison is strict `<`).
- Boxes taller than `left[0]` can never enter, and the scan stops.
- More rooms than boxes: every box may be placed.
- Duplicate heights are handled by the sorted matching.
