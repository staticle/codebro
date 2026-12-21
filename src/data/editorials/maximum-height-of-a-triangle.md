Build a triangle whose `i`-th row has `i` balls, each row a single color, adjacent rows different colors, from `red` red and `blue` blue balls. Return the maximum possible height. Both counts are at most 100, so brute force over heights is fine, but the trap is committing to one starting color - the optimum may start with the less plentiful color.

## The key observation

Choosing the color of row 1 forces every later row: colors alternate. Row `i` (1-indexed) needs `i` balls of color `(start + i - 1) mod 2`. So there are only two candidate patterns, and for each we simply take rows while the required color has enough balls left.

## Approach

- For each starting color, copy the counts.
- Walk rows `i = 1, 2, ...` with the current color; if its count is at least `i`, subtract `i`, record `i` as a candidate height, flip the color and continue; otherwise stop.
- Return the best height over both starts.

```text
ans = 0
for start in [0, 1]:          # 0 = red, 1 = blue
    rem = [red, blue]
    color = start
    i = 1
    while rem[color] >= i:
        rem[color] -= i
        ans = max(ans, i)
        color = 1 - color
        i += 1
return ans
```

For a fixed start the color of every row is determined, so a triangle of height `h` exists iff each color's count covers the sum of the rows it owns. The greedy loop constructs the longest prefix where every row fits; once row `i` does not fit, neither does any taller triangle with this start, since the same color's next demand (`i + 2`) is even larger and its supply only shrinks. Trying both starts covers every possible triangle, as row 1 is either red or blue.

## Complexity

- **Time:** `O(sqrt(red + blue))` per start - row demands grow quadratically, so at most about 14 rows per start at the limits.
- **Space:** `O(1)`.

## Edge cases

- `red = blue = 1`: height `1` - row 2 needs two of the other color.
- `red = 1, blue = 100`: starting red gives 2 (red, blue); starting blue gives 1 - the max is 2.
- `red = 2, blue = 4`: height 3 (blue, red, blue needs `1 + 3` blue and `2` red).
- `red = 10, blue = 1`: height 2.
- Starting with the smaller pile can win, which is why both starts must be simulated.
