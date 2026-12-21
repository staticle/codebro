Given two integers `num1` and `num2`, return their sum. Both are constrained to `[-100, 100]`, so the answer lies in `[-200, 200]`, a range that fits comfortably in every integer type these languages offer. The naive trap is to over-engineer the problem - simulating carries digit by digit, or converting to strings to handle a sign - when the language's own addition operator already implements exactly the required semantics. A subtler trap is worrying about overflow: the maximum magnitude is 200, far below even a 16-bit limit.

## Approach

Return `num1 + num2` directly.

```text
return num1 + num2
```

The `+` operator on integers is mathematical addition: it is commutative and associative, and it handles negative operands correctly in two's complement representation. For example, `-10 + 4` is `-6`: the representation computes it by adding bit patterns, and the result is exactly the mathematical sum as long as no overflow occurs. Here no overflow can occur, because both operands and the result stay within `[-200, 200]`, and every integer type used by the supported languages is at least 32-bit signed.

The correctness argument is immediate from the problem statement: the requested output is defined as the sum, and the expression computes the sum. There is no traversal, no state and no order-dependence to prove - the single expression is the specification. Any additional machinery (carry loops, string parsing) would have to agree with the operator anyway, so it could only add opportunities for bugs such as mishandling a negative sign or dropping a carry.

## Complexity

- **Time:** `O(1)` - a single arithmetic instruction.
- **Space:** `O(1)`.

## Edge cases

- Both operands negative: `-100 + -100 = -200`.
- Mixed signs: `-10 + 4 = -6`, and `100 + -100 = 0`.
- Zero operands: `0 + 0 = 0`.
- Extremes: `100 + 100 = 200` and `-100 + -100 = -200` both fit.
- No carry or borrow logic is needed at any point; the constraint is what makes that safe.
