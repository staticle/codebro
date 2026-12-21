Bob picks one digit `d1` and replaces every occurrence of it in `num` with another digit `d2` (possibly itself), and may do this separately for the maximum and the minimum. Return `max - min`. `num` is at most 10^8, so it has at most nine digits; brute force over the 100 ordered pairs is actually fine, but the place-value structure gives the answer directly.

## The key observation

For the maximum, the leftmost digit that is not already `9` is the best one to raise to `9`: it is the most significant changeable position. For the minimum, remapping the very first digit to `0` is best: it is the most significant digit, and leading zeros are allowed in the result.

## Approach

- Convert `num` to a string `s`.
- Minimum: `int(s.replace(s[0], '0'))`.
- Maximum: find the first character of `s` that is not `'9'`, replace all of its occurrences with `'9'`, and parse. If every digit is `9`, the maximum is `num` itself.
- Return maximum minus minimum.

```text
s = str(num)
mi = int(s with every s[0] replaced by '0')
for c in s:
    if c != '9':
        return int(s with every c replaced by '9') - mi
return num - mi
```

For the minimum, changing the first digit `d` to `0` lowers the value by at least `10^(n-1)`, its place value, while changing any other single digit lowers it by at most `10^(n-1) - 1`, the largest possible change in the remaining positions. So no other remap can do better, and zeroing all copies of that digit only helps. For the maximum the same argument runs in reverse: raising the leftmost non-`9` digit at position `p` gains at least `10^p`, while any remap confined to lower positions gains at most `10^p - 1`. Replacing every occurrence of the chosen digit is exactly what the problem's remap operation does, and it can only amplify the gain or the loss.

## Complexity

- **Time:** `O(d)` for the two string replacements, with `d <= 9` digits.
- **Space:** `O(d)` for the digit strings.

## Edge cases

- Single-digit `num`: the minimum is `0` (first digit to `0`), the maximum is `9` (or `num` when it is `9`).
- All digits `9`: the maximum stays `num`.
- The minimum may have leading zeros (`11891 -> 890`); this is intended.
- Digit `0` can be remapped to `9` for the maximum, e.g. `90 -> 99`.
- Remapping a digit to itself is allowed, which is why the maximum can equal `num`.
- If the first digit appears again later, all of its copies become `0` for the minimum.
