Build a `width x height` binary matrix in which every `sideLength x sideLength` square contains at most `maxOnes` ones, and maximize the total number of ones. The boards are small (`<= 100` per side) but the search space is `2^(width*height)`, so the naive trap is any kind of per-cell greedy or brute force - the structure has to be exploited.

## The key observation

Fix `x = sideLength` and label each cell by its residue pair `(i mod x, j mod x)`. Any `x` consecutive rows contain each row residue exactly once, and likewise for columns, so **every** `x x x` square contains exactly one cell of each of the `x²` residue classes. The window constraint therefore says: in every window, at most `maxOnes` classes may hold a one. Conversely, filling exactly `maxOnes` whole classes with ones gives exactly `maxOnes` ones in every window - always feasible. To maximize the total, fill the classes that contain the most cells.

## Approach

The reference solution (Python) is short:

- Allocate `cnt` of size `x²`.
- For every cell `(i, j)` of the board, increment `cnt[(i % x) * x + (j % x)]` - this counts how many cells belong to each class.
- Sort `cnt` descending and sum the first `maxOnes` entries.

```text
x = sideLength
cnt = [0] * (x * x)
for i in 0..width-1:
    for j in 0..height-1:
        cnt[(i % x) * x + (j % x)] += 1
sort cnt descending
return sum(cnt[0..maxOnes-1])
```

A class `(a, b)` has `(# rows i with i % x == a) * (# cols j with j % x == b)` cells - roughly `(width/x) * (height/x)`, larger for residues that occur one extra time when the dimension is not a multiple of `x`. The double loop counts this directly, which is simpler than the closed form and still cheap.

Feasibility: set a cell to 1 iff its class is among the chosen `maxOnes`. Every window contains one cell of each class, hence exactly `maxOnes` ones - the limit is respected, and the total is the sum of the chosen class sizes.

Optimality: every window is a translate of the same residue motif and contains exactly one cell per class, so no window can host more than `maxOnes` ones however they are arranged. Conversely, once a class is chosen, *all* of its cells can be set to 1 simultaneously - each window still sees exactly one cell from it - so a class is worth its full size. The best use of the `maxOnes` slots is therefore on the classes that occur most often: swapping a slot from a smaller class to a larger one cannot lose ones, and the periodic layout realizes the resulting sum exactly. Sorting and taking the top `maxOnes` attains the maximum.

## Complexity

- **Time:** `O(width * height + x² log x²)` - one pass over the board, then sorting at most `10^4` counts.
- **Space:** `O(x²)` for the counts.

## Edge cases

- `maxOnes = 0` - the empty sum returns `0`.
- `maxOnes = x²` - every class is chosen and the answer is `width * height`.
- `sideLength = 1` - each class is one cell with count `1`, so the answer is `maxOnes`.
- `width` or `height` a multiple of `x` - all classes in that dimension have equal size.
- Non-multiples - the extra residue row/column makes some classes larger, and sorting picks them first.
