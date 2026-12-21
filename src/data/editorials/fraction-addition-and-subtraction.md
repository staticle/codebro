Add and subtract up to ten fractions whose numerators and denominators are in `[1, 10]`, and return the result as an irreducible fraction, writing integer results over `1`. The naive trap is reducing after every term with `lcm` bookkeeping and ad-hoc sign handling - easy to get wrong when the running result is negative. Because every denominator is at most 10, a single fixed common denominator can absorb every fraction in the input.

## Approach

Pick `y = 6 * 7 * 8 * 9 * 10 = 30240`, which is a multiple of every possible denominator (and of `lcm(1..10) = 2520`). Keep a single numerator `x = 0`.

- If the expression starts with a digit, prepend `+` so every term has an explicit sign.
- Walk the string: read the sign, then the fraction text up to the next `+` or `-`, split it on `/`, and update `x += sign * a * y // b`.
- After all terms, compute `z = gcd(x, y)`, divide both by `z`, and return `"x/y"`.

Because `gcd(0, y) = y`, a zero numerator reduces to `0/1` automatically.

```text
x = 0
y = 6 * 7 * 8 * 9 * 10
if expression[0] is a digit: expression = "+" + expression

i = 0
while i < len(expression):
    sign = -1 if expression[i] == "-" else 1
    i += 1
    j = i
    while j < len(expression) and expression[j] not in "+-": j += 1
    a, b = split(expression[i:j], "/")
    x += sign * int(a) * y // int(b)
    i = j

z = gcd(x, y)
return str(x // z) + "/" + str(y // z)
```

After processing `k` terms, `x / y` equals the exact sum of the first `k` fractions: each term `±a/b` is added as `±a * (y / b)` over `y`, and `y / b` is an exact integer by construction. Dividing numerator and denominator by their gcd preserves the value and leaves an irreducible fraction, since no prime can then divide both. The sign lives entirely in `x`, and `gcd` of a negative numerator and positive denominator returns a positive divisor, so the denominator stays positive.

## Complexity

- **Time:** `O(f + log y)` for `f` fractions - one pass over the expression plus one Euclidean gcd at the end.
- **Space:** `O(1)` extra state. The intermediate numerator stays tiny: at most ten terms of size `10 * 30240`, about `3 * 10^6`.

## Edge cases

- `"-1/2+1/2"` gives `"0/1"` - the zero result must still be a fraction.
- `"1/3-1/2"` gives `"-1/6"`; the minus sign belongs to the numerator.
- Denominator `1` (`"1/1+1/1"`) gives `"2/1"`, not `"2"`.
- A positive first fraction has no leading `+`; the code adds one.
- A single fraction such as `"-3/4"` is returned reduced as `"-3/4"`.
- A result that is an integer is always written as `n/1`.
