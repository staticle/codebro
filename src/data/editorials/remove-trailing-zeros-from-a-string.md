`num` is a positive integer written as a string of up to 1000 digits with no leading zeros, and the job is to strip the zeros at its end. The length bound rules out the arithmetic shortcut: converting to a number loses precision beyond about 15-16 significant digits, so `int(num)` or `Number(num)` followed by formatting is simply wrong for most valid inputs. The string itself is the right representation.

## Approach

Walk from the last character leftwards while it is `'0'`, then return the prefix ending at the first non-zero character. The scan is linear in the worst case and stops immediately when the last digit is already non-zero. Because `num` is positive and has no leading zeros, at least one non-zero digit exists, so the walk always stops before running off the string and the result is never empty. Languages with a built-in right-strip express the same thing directly (`num.rstrip("0")`, `rtrim($num, "0")`); the explicit loop is what the other reference solutions use.

```text
i = len(num) - 1
while i >= 0 and num[i] == '0':
    i -= 1
return num[0 .. i]
```

The trailing zeros of `num` are exactly its maximal suffix consisting of `'0'`. The loop stops at the first character from the right that is not `'0'`, so the returned prefix keeps every significant digit, including interior zeros, and drops exactly the trailing ones. The value represented is unchanged, and when the last character is not `'0'` nothing is removed.

## Complexity

- **Time:** $O(n)$ - one backward scan, where $n$ is the number of digits.
- **Space:** $O(1)$ extra; the returned substring itself is $O(n)$ output.

## Edge cases

- `"123"`: no trailing zeros, returned unchanged.
- `"51230100"`: two trailing zeros removed, result `"512301"`.
- `"1000"`: result `"1"`.
- Interior zeros are kept: `"1020"` becomes `"102"`.
- `"10"`: result `"1"`.
- An all-zero input cannot occur under the constraints (positive integer, no leading zeros), so the prefix is always non-empty.
