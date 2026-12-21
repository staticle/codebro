Given a square such as `a1`, decide whether it is white. The input is always valid, with a letter from `a` to `h` and a digit from `1` to `8`. The trap is to hardcode a board or to assume `a1` is white; a single parity check settles it.

## The key observation

Map the letter to a column `c = letter - 'a'` and the digit to a row `r = digit - '1'`. Neighbouring files and neighbouring ranks have opposite colours, and `a1` is black. So colour alternates with `c + r`: the square is white exactly when `c + r` is odd.

ASCII makes this direct: `'a' = 97` and `'1' = 49` are both odd, so `ord(letter) + ord(digit)` has the same parity as `c + r`. Testing that sum modulo 2 against 1 is therefore exactly the colour test.

## Approach

Add the two character codes and check whether the sum is odd.

```text
return (code(coordinates[0]) + code(coordinates[1])) mod 2 == 1
```

Induct on `c + r`: `a1` has even sum and is black, and moving one square left, right, up or down changes exactly one coordinate by one - flipping parity and colour together. Hence white iff the parity is odd. The ASCII offsets 97 and 49 are both odd, so adding them preserves parity, and the one-line test agrees with `c + r` on every valid coordinate.

## Complexity

- **Time:** `O(1)` - two code lookups and a modulo.
- **Space:** `O(1)`.

## Edge cases

- `a1`: even sum, black, returns false.
- `h1`: `7 + 0` odd, white, returns true.
- `a8`: `0 + 7` odd, white, returns true.
- `h8`: `7 + 7` even, black, returns false.
- `c7`: `2 + 6` even, black, returns false, matching the example.
- `h3`: `7 + 2` odd, white, returns true.
