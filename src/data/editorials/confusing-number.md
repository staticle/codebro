A number is **confusing** if rotating it 180 degrees gives a valid but different number. Valid digits map as `0->0`, `1->1`, `6->9`, `8->8`, `9->6`; digits `2,3,4,5,7` become invalid; and the rotation also reverses digit order, so leading zeros of the rotated form are ignored. With `n` up to $10^9$ there are at most ten digits - the naive trap is converting to a string, reversing it, and parsing, which forgets to detect invalid digits, or reversing but forgetting to map `6` and `9` (rotating `89` gives `68`, not `86`), or treating `0` as confusing.

## Approach

Peel digits off `n` from the least significant end while building the rotated value:

1. Maintain `x` (the unprocessed part of `n`) and `y` (the rotated number built so far).
2. Take `d = x % 10`, divide `x` by 10.
3. Look `d` up in the map. If it is invalid (`-1`), return `false` immediately - a single bad digit disqualifies the whole number.
4. Otherwise append the mapped digit to `y` with `y = y * 10 + mapped`.

```text
map = [0, 1, -1, -1, -1, -1, 9, -1, 8, 6]
x = n, y = 0
while x > 0:
    x, d = divmod(x, 10)
    if map[d] < 0: return false
    y = y * 10 + map[d]
return y != n
```

The loop processes digits in the order least significant first, and each mapped digit is appended as the new least significant digit of `y` - so the first digit processed (the last of `n`) becomes the most significant digit of `y`. That is exactly the 180-degree rotation: reverse the order and map each digit. Building `y` as an integer automatically discards leading zeros of the rotated representation, matching the problem's convention (rotating `100` gives `1`). After the loop, `y` is the rotated number if all digits were valid, and the number is confusing precisely when it differs from `n`. For `n = 0` the loop never runs, `y = 0`, and the result is `false` - correct, since rotating `0` gives `0`.

## Complexity

- **Time:** `O(log n)` - one iteration per decimal digit, constant work each.
- **Space:** `O(1)` - the map, `x`, `y` and the digit.

## Edge cases

- `0`: rotates to itself, `false`.
- `6` and `9`: rotate to each other, `true`; `8` and `1`: rotate to themselves, `false`.
- Any number containing `2, 3, 4, 5` or `7`: `false`, even if the rest rotates.
- `10`: rotates to `1`, `true` - the trailing zero becomes a leading zero and is dropped.
- `89`: rotates to `68`, `true`.
- `11`: rotates to `11`, `false`.
- `916`: rotates to `916` (6->9 first, then 1, then 9->6), `false` - a rotation can preserve the value without preserving the digits.
