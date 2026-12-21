We are given non-overlapping white intervals `tiles` and a carpet of length `carpetLen`, and must maximize how many white tiles the carpet covers. Coordinates go up to `10^9`, so trying every possible carpet position is impossible. A sweep over all integer positions is equally hopeless. The useful fact is that an optimal placement can be assumed to start at the left endpoint of some white tile.

To see that, take any optimal placement whose left edge is `x`. If `x` lies in a gap, slide the carpet right to the next tile start: no white tile is lost on the left, and the right edge only moves right. If `x` lies inside a white tile `[l, r]`, slide left to `l`: every unit moved gains one white tile on the left and can lose at most one on the right, so coverage does not decrease. Repeating gives an optimal placement starting at some `l_i`.

## Approach

- Sort the tiles by their left endpoints.
- For each tile `i`, treat `l_i` as the carpet's left edge.
- Advance a pointer `j` while tile `j` ends no later than `l_i + carpetLen - 1`, adding its full length to a running sum `s`.
- The next tile `j`, if any, may be partially covered: add `l_i + carpetLen - l_j` when that is positive.
- Update the answer, then remove tile `i` from `s` before moving to the next start.

```text
sort tiles by left endpoint
s = 0; ans = 0; j = 0
for i from 0 through n-1:
    li, ri = tiles[i]
    while j < n and tiles[j].right - li + 1 <= carpetLen:
        s = s + length(tiles[j])
        j = j + 1
    if j < n and li + carpetLen > tiles[j].left:
        ans = max(ans, s + li + carpetLen - tiles[j].left)
    else:
        ans = max(ans, s)
    s = s - length(tiles[i])
return ans
```

After the `while` loop, `s` is the total length of the fully covered tiles `i` through `j-1`, and `j` is the first tile not fully covered. Because the tiles are sorted and non-overlapping, no tile after `j` can intersect the carpet, and the partial formula counts exactly the overlap with tile `j`. The pointer `j` only moves forward, so every tile enters and leaves the window once. Taking the maximum over all tile starts is optimal by the shifting argument above.

## Complexity

- **Time:** `O(n log n)` for sorting plus `O(n)` for the two-pointer sweep.
- **Space:** `O(n)` auxiliary in the worst case for the sort; the sweep itself is `O(1)`.

## Edge cases

- A single tile: the answer is `min(tile length, carpetLen)`.
- A tile longer than the carpet: the partial branch counts exactly `carpetLen` of it.
- Adjacent tiles: they behave like one longer white stretch, and the window adds them separately.
- Large gaps: the carpet may span several tiles and empty space; the running sum handles that.
- `carpetLen` at least the span from the first tile to the last: every white tile is covered.
- Coordinates near `10^9`: only differences and sums of lengths are used, and the answer is at most `10^9`.
