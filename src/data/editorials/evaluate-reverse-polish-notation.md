You are given `tokens`, a valid arithmetic expression in Reverse Polish Notation: operands are integers and `+`, `-`, `*`, `/` apply to the two most recent operands. Return the integer value. Division truncates toward zero, everything fits in 32 bits, and `tokens.length` can reach $10^4$.

The naive trap is to parse the expression recursively or to evaluate with floating point. Recursion is unnecessary because RPN already encodes the evaluation order, and floating point is wrong for division: you need truncation toward zero, not rounding or floor. A second trap is token classification: `"-11"` is an operand, not the `-` operator.

## Approach

One stack of integers, scanned left to right:

- An operand token is converted to an integer and pushed.
- An operator pops the top two values. The first pop is the right operand `y`, the second is the left operand `x`; order matters for `-` and `/`. Push the result of `x op y`.

Because the expression is valid, every operator sees at least two values, and exactly one value remains at the end.

```text
stack = []
for token in tokens:
    if token is one of "+", "-", "*", "/":
        y = stack.pop()   # right operand
        x = stack.pop()   # left operand
        stack.push(x op y)
    else:
        stack.push(integer(token))
return stack.pop()
```

For division, the Python reference uses true division followed by `int(...)`, which truncates toward zero, and the Java reference uses integer division, which does the same. Both give `-3` for `-7 / 2`. Floor division would wrongly give `-4`; that difference only shows up with a negative operand, which is why it is easy to miss.

Correctness: after processing a prefix of tokens, the stack holds the values of the subexpressions that are complete but not yet consumed, bottom to top. An operand is a complete subexpression. An operator combines the two most recent complete subexpressions, which are exactly the top two stack entries, preserving the invariant. A valid RPN expression ends with one complete subexpression, the answer.

## Complexity

- **Time:** `O(n)` - each token is pushed or popped once, and each operator does constant work.
- **Space:** `O(n)` - worst case all operands precede their operators, so the stack can hold about `n` values.

## Edge cases

- A single operand: the loop pushes it and returns it.
- Negative operands such as `"-11"`: classify by membership in the operator set, not by the first character.
- Negative division: `-7 / 2` is `-3`, truncating toward zero.
- Exact division: `13 / 5` is `2`.
- Very deep expressions: an `O(n)` stack, but no call-stack recursion.
