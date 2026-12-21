Three numbers up to 9999 are zero-padded to four digits; the `i`-th digit of the key is the minimum of the `i`-th digits of all three. Return the key as a number, dropping leading zeros. The naive trap is string handling: converting to strings, padding to length 4, comparing characters, re-padding and parsing - each step is an easy place to get the padding wrong, and the inputs range from 1 to 4 digits. The arithmetic route avoids strings entirely.

## The key observation

Digit `t` from the right (0-based) of a zero-padded number is `(num // 10^t) % 10`: integer division drops the low digits and the modulo takes the next one. For positions beyond the number's length the result is 0, which is exactly the padding. One expression extracts a padded digit, and summing `min-digit * 10^t` over the four positions assembles the key - leading zeros contribute nothing, so the result is automatically free of them.

## Approach

Maintain `place = 1` and `ans = 0`. For four iterations take `d = min((num1 // place) % 10, (num2 // place) % 10, (num3 // place) % 10)`, add `d * place` to `ans`, and multiply `place` by 10.

```text
ans = 0
place = 1
repeat 4 times:
    d = min(num1 // place % 10,
            num2 // place % 10,
            num3 // place % 10)
    ans += d * place
    place *= 10
return ans
```

At iteration `t`, `place = 10^t`, and `num // 10^t % 10` is the `t`-th digit from the right of the zero-padded four-digit representation of `num` (0 when `t` is beyond its length). So `d` is exactly the minimum digit at that position, as the key definition requires. Adding `d * 10^t` for `t = 0..3` yields the four-digit key as an integer; positions whose minimum is 0 add nothing, which matches returning the value without leading zeros.

## Complexity

- **Time:** `O(1)` - exactly four iterations with three divisions each.
- **Space:** `O(1)`.

## Edge cases

- 1, 10, 1000 -> 0: at every position at least one number has a 0, and the key is all zeros.
- Single-digit numbers: the padding zeros dominate the higher positions, so only positions where all three have digits matter - 1, 2, 3 -> 1.
- 987, 879, 798 -> 777.
- 9999, 9999, 9999 -> 9999.
- The answer may legitimately be 0; no special case is needed.
- Four digits always suffice, since every input is at most 9999.
