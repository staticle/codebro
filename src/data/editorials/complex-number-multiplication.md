Multiply two complex numbers given as strings of the form `"real+imaginaryi"`, e.g. `"1+-1i"`, and return the product in the same format. The algebra is elementary, `(a + bi)(c + di) = (ac - bd) + (ad + bc)i`; the actual difficulty is parsing. The naive trap is assuming the parts are unsigned or that the string has a clean `+`/`-` shape - the real or imaginary part can be negative, so the separator is a literal `'+'` that may be followed by a minus sign, as in `"1+-1i"`.

## Approach

For each input:

- Drop the trailing `'i'`, leaving `"real+imaginary"`.
- Split on `'+'` - there is exactly one such separator, and a leading minus stays attached to its number.
- Convert both pieces with the language's integer parser, which understands `"-1"`.

Then compute `real = a1 * a2 - b1 * b2` and `imag = a1 * b2 + a2 * b1`, and format as `real + "+" + imag + "i"`. The reference always emits the literal `+` separator even when the imaginary part is negative, producing `"0+-2i"` - that is the format the problem expects, not `"0-2i"`.

```text
a1, b1 = ints(num1 without trailing 'i' split on '+')
a2, b2 = ints(num2 without trailing 'i' split on '+')
real = a1 * a2 - b1 * b2
imag = a1 * b2 + a2 * b1
return str(real) + '+' + str(imag) + 'i'
```

Splitting on `'+'` is safe because the only plus sign in a valid complex string is the separator between the parts; every other sign is a minus attached to digits. Evaluating `i^2` as `-1` in the real term (`a1*a2 - b1*b2`) and collecting the `i` coefficients in the imaginary term is exactly the distributive expansion.

## Complexity

- **Time:** `O(|num1| + |num2|)` for parsing, constant arithmetic after that.
- **Space:** `O(1)` besides the returned string.

## Edge cases

- `"0+0i"` times anything: `"0+0i"`.
- Pure imaginary `"0+1i"` times itself: `"-1+0i"`.
- Pure real `"3+0i"` times `"2+0i"`: `"6+0i"`.
- Negative imaginary parts: `"1+-1i"` squared gives `"0+-2i"`.
- Both parts negative, e.g. `"-1+-1i"`: parses as `a = -1`, `b = -1`.
- A zero imaginary part still prints as `"+0i"`.
