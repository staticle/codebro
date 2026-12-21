You are given a string and a list of shift operations, each either a left shift or a right shift by some amount, defined as moving characters from one end to the other one at a time. Apply them all and return the final string.

The naive trap is to execute each operation literally - rotate the string `amount` times, or slice it repeatedly - which is $O(n \cdot \sum amount)$ and fiddly with edge cases. The observation that collapses the work is that shifts compose: only the net rotation modulo the length matters, so the whole list reduces to one number.

## Approach

1. Convert every shift to a signed right rotation: right shifts add `amount`, left shifts subtract it.
2. Sum them into one net value.
3. Normalize modulo the string length. Python's `%` already returns a non-negative result for negative operands; the C++ reference uses `((x % n) + n) % n`.
4. Rotate once: the last `x` characters become the prefix, the rest stay after them. For `x = 0` this returns the string unchanged.

```text
x = sum(amount if direction == 1 else -amount for each [direction, amount])
x = ((x % n) + n) % n
return s[n - x:] + s[:n - x]
```

A right shift by one is the cyclic rotation $\rho$. Applying shifts in sequence is composition, and rotations commute and add: $\rho^a \circ \rho^b = \rho^{a+b}$. A left shift by `b` is a right shift by `-b`. By induction over the operations, the final string is $\rho^{\text{net}}(s)$, and since $\rho$ has period $n$, reducing the exponent modulo $n$ changes nothing. The final slice expression is exactly the definition of a right rotation by `x`: the suffix of length `x` moves to the front.

## Complexity

- **Time:** $O(n + m)$ - $O(m)$ to fold the shifts and $O(n)$ to build the rotated string.
- **Space:** $O(n)$ for the returned string, $O(1)$ auxiliary.

## Edge cases

- Net shift a multiple of the length: `x` normalizes to 0, returning `s` unchanged.
- Left-dominant net, e.g. net $-2$: normalization turns it into a right rotation by $n - 2$.
- A single-character string: every shift is a no-op; `x` is always 0 modulo 1.
- Zero-amount shifts: contribute nothing to the sum.
- Mixed directions that cancel, as in the second example where the net is 3: only that rotation is applied.
- Amounts larger than the length: the modulo absorbs them.
