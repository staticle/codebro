Two squares of an `8 x 8` chessboard are given as coordinates like `"a1"` and `"c3"`; decide whether they have the same color. The board alternates colors, so a square's color is fully determined by the parity of its column plus row - no board needs to be built. The naive traps are comparing only one coordinate, or forgetting that moving along a row flips the color just as moving along a column does. Since every input is a valid square, no bounds checking is needed.

## Approach

Convert both coordinates to 0-based indices: column is `letter - 'a'`, row is `digit - '1'`. Squares `(c1, r1)` and `(c2, r2)` share a color exactly when `(c1 + r1)` and `(c2 + r2)` have the same parity, which is the same as `(c1 - c2) + (r1 - r2)` being even. The reference computes those two differences and tests `(x + y) % 2 == 0`.

```text
checkTwoChessboards(c1, c2):
    x = c1[0] - c2[0]
    y = c1[1] - c2[1]
    return (x + y) % 2 == 0
```

A square `(c, r)` has color parity `(c + r) mod 2`. The difference of the two parities is `(c1 + r1) - (c2 + r2)`, which modulo 2 equals `(c1 - c2) + (r1 - r2)` because subtraction and addition agree mod 2. That value is even exactly when the parities match. ASCII differences equal the index differences for both letters and digits, so the computation is exact. Note that in C++ and Java a negative odd sum yields `-1`, still nonzero, so comparing against zero is safe without `abs`.

## Complexity

- **Time:** `O(1)` - two subtractions and a parity test.
- **Space:** `O(1)`.

## Edge cases

- The same square twice: differences are zero, answer `true`.
- Adjacent squares, horizontally or vertically: exactly one difference is odd, answer `false`.
- Diagonal neighbors such as `"a1"` and `"b2"`: both differences are odd, the sum is even, answer `true` - a diagonal move preserves color.
- Two squares two apart, like `"a1"` and `"c1"`: answer `true`.
- Coordinates differing in only one axis: the other difference is zero and contributes nothing.
- Letter and digit ranges are guaranteed valid, so there is no wrapping or out-of-range case.
