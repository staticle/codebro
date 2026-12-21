Given a color `"#ABCDEF"`, find the most similar color that has a shorthand form `"#XYZ"`, meaning it expands to `"#XXYYZZ"`. Similarity is the negative squared distance summed per channel: $-(AB-UV)^2 - (CD-WX)^2 - (EF-YZ)^2$. Any optimal answer is accepted.

Trying all $16^3 = 4096$ shorthand colors works, but the structure is much simpler: the objective is a sum of three independent terms, one per channel.

## The key observation

For one channel with byte value `q`, the candidate shorthand values are the multiples of 17: `0, 17, 34, ..., 255` (since `0xXX = 17 * X`). Minimizing `(q - 17y)^2` over `y` means choosing the nearest multiple of 17. Write `q = 17a + b` with `0 <= b < 17`. The nearest candidates are `17a` (distance `b`) and `17(a+1)` (distance `17 - b`). Round up exactly when `17 - b < b`, i.e. `b > 8`; at `b = 8` rounding down is closer (`8` vs `9`).

Since the three channel terms are independent and each is minimized separately, the combination of per-channel minima is the global minimum.

## Approach

1. Split the input into its three two-digit hex pairs.
2. For each pair, parse it as a byte `q`.
3. Compute `y = q / 17`, and if `q % 17 > 8`, increment `y`.
4. Format `17 * y` as two hex digits - which is just the hex digit `y` written twice - and concatenate the channels with a leading `#`.

```text
f(x):
    q = parse_hex(x)
    y = q / 17
    if q % 17 > 8: y += 1
    return hex2(17 * y)

return "#" + f(color[1:3]) + f(color[3:5]) + f(color[5:7])
```

For each channel, `17y` is the multiple of 17 closest to `q`: the rounding rule compares the two surrounding multiples and picks the nearer one, with the exact tie at `b = 8` resolved downward (either choice would be optimal if distances were equal, but here down is strictly closer). Because the similarity is the negative sum of the three squared errors, and each error is independently minimal, no other shorthand color can score higher.

## Complexity

- **Time:** $O(1)$ - three channels, constant work each.
- **Space:** $O(1)$ - a handful of strings and integers.

## Edge cases

- A channel already of the form `XX`: the remainder is 0 and the same pair is returned.
- Remainder exactly 8: rounds down, e.g. `0x08` becomes `00`.
- Remainder exactly 9: rounds up, e.g. `0x09` becomes `11`.
- Maximum channel `0xff = 255 = 17 * 15`: returns `ff`; no rounding overflow is possible because `q / 17 <= 15` and the remainder is 0 at the top.
- Minimum channel `0x00`: returns `00`.
- Leading zeros: the two-digit formatting preserves them, so `"#000000"` stays valid.
- Uppercase hex digits in the input: the `cpp` reference handles them explicitly, though the constraints only promise lowercase.
