Given a lowercase string and `k`, map each letter to its alphabet position, concatenate the decimal values into one number, then take the digit sum `k` times. The trap is numeric: the concatenation for 100 letters can be a 200-digit integer, far beyond any built-in integer type, so converting it to a number overflows. The right representation is the digit string itself.

## Approach

```text
t = ""
for c in s:
    t += str(c - 'a' + 1)

repeat k times:
    sum = 0
    for digit in t:
        sum += digit
    t = str(sum)
return int(t)
```

The first loop builds exactly the decimal representation of the converted integer, since each letter contributes its value in decimal with no separators and no leading zeros (values are 1..26). Each transform replaces the digit string with the decimal representation of its digit sum - the same operation on the underlying integer, but performed digit by digit so it never overflows. After `k` transforms the string denotes the requested value, and converting the short final string back to an integer is safe.

The digit string is enough because a digit sum is well defined on the decimal representation alone, independent of any numeric type. The length only shrinks: at most 200 digits initially, then at most 4 digits (the sum is at most 1800), then at most 3, and so on. Once a single digit is reached, further transforms are no-ops, which is why even the maximum `k` is harmless.

## Complexity

- **Time:** $O(|s| + k \cdot D)$ where $D$ is the digit count, bounded by $2|s|$ - effectively $O(|s| + k)$ since the length collapses after the first transform.
- **Space:** $O(|s|)$ for the digit string.

## Edge cases

- `k = 1` returns the first digit sum: `"iiii"` gives 36.
- A single `'z'` converts to `"26"` and then to 8.
- `"leetcode"` with `k = 2` gives 6: the letters sum to 33, then 3 + 3.
- Once the value is a single digit, extra transforms leave it unchanged, so `k = 10` is fine.
- No leading zeros ever appear, because every letter value is at least 1.
