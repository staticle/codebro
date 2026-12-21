Given an integer `num` and a window size `k`, the k-beauty is the number of length-`k` substrings of the decimal representation of `num` that represent a divisor of `num`. Leading zeros are allowed, and zero is never a divisor. The constraint is small enough that the straightforward scan is intended; the trap is forgetting either the zero rule or that leading zeros change the parsed value.

## The key observation

Every length-`k` substring is identified by its starting index, and there are exactly `d - k + 1` of them when `num` has `d` digits. Parsing a substring such as `"04"` yields `4`, not `04`, so the divisor test must use the numeric value after parsing. A substring whose value is zero must be skipped even though `num % 0` would be an error.

## Approach

- Convert `num` to a string `s`.
- For every start index `i` from `0` through `len(s) - k`, parse `s[i : i + k]` as an integer `t`.
- If `t != 0` and `num % t == 0`, increment the answer.
- Return the answer.

```text
ans = 0
s = str(num)
for i from 0 through len(s) - k:
    t = int(s[i : i + k])
    if t != 0 and num % t == 0:
        ans = ans + 1
return ans
```

The loop visits each length-`k` substring exactly once, so there is no double counting. A window contributes exactly when its parsed value is nonzero and divides `num`, which is precisely the definition of k-beauty; conversely, any window satisfying the definition is visited at its unique start. The guard `t != 0` is necessary because zero has no divisibility relationship that should count, and the parsed value handles leading zeros correctly.

## Complexity

- **Time:** `O(d * k)` for the reference's slice-and-parse implementation, where `d` is the number of digits; with `k <= d` this is tiny for the given limits. A rolling remainder would reduce it to `O(d)`, but is unnecessary here.
- **Space:** `O(d)` for the decimal string.

## Edge cases

- A window equal to `"0"` or `"00"`: skipped because the parsed value is zero.
- A window with a leading zero, such as `"04"`: tested as `4`.
- `k` equal to the number of digits: exactly one window, the whole number, which always divides itself.
- `k = 1`: each digit is tested separately.
- Repeated windows, such as the two `"43"` windows in `430043`: each occurrence counts independently.
- The number itself may contain zeros without making other windows invalid; only the window's own parsed value matters.
