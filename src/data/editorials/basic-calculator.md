Evaluate a valid arithmetic expression containing non-negative integers, `+`, `-`, parentheses and spaces, where `-` may be unary. The length can reach $3 \cdot 10^5$, so a recursive descent parser risks a stack overflow on deeply nested input, and a two-pass infix-to-postfix conversion needs extra storage and care. The naive trap is treating a parenthesized group as a standalone expression and forgetting the sign that precedes its opening parenthesis, or mishandling unary minus and multi-digit numbers.

## Approach

The reference solution scans once with an explicit stack. Two pieces of state describe the expression being built since the last unmatched `(`: `ans`, the value accumulated so far, and `sign`, the sign to apply to the next term.

- A run of digits is parsed as one number `x` and added: `ans += sign * x`.
- `+` and `-` set `sign` to `1` or `-1`. This covers unary minus, because the operator simply precedes the next operand or `(`.
- `(` saves the enclosing context: push `ans`, then push `sign`, and restart with `ans = 0`, `sign = 1`.
- `)` finishes the group: pop the saved sign and the saved value, and replace `ans` with `savedSign * ans + savedAns`.
- Spaces are skipped.

```text
stack = []
ans = 0, sign = 1
for i in 0 .. len(s) - 1:
    c = s[i]
    if c is a digit:
        x = the whole number starting at i
        ans += sign * x
        i = index after x
    else if c == '+': sign = 1
    else if c == '-': sign = -1
    else if c == '(':
        push ans; push sign
        ans = 0; sign = 1
    else if c == ')':
        ans = pop() * ans + pop()

return ans
```

The invariant is that `ans` equals the value of the expression since the last unmatched `(` (or the start), and `sign` is ready for the next operand. The stack holds the `(ans, sign)` pair of every enclosing context. On `)`, the group's value is multiplied by the sign before its `(`, which is exactly how a parenthesized term participates in the outer expression, and added to the outer accumulated value. Restoring the context leaves the invariant true one level up. At the end the stack is empty and `ans` is the whole expression.

## Complexity

- **Time:** $O(n)$ - each character is examined once, and digit runs advance the index past themselves.
- **Space:** $O(d)$ for the stack, where $d$ is the maximum parenthesis nesting; $O(n)$ in the worst case.

## Edge cases

- Leading and trailing spaces: skipped.
- Unary minus, as in `-(2 + 3)`: `-` sets the sign, then `(` pushes it.
- Nested parentheses: each level saves and restores its own context.
- Multi-digit numbers: parsed as a run, not digit by digit.
- A single number with no operator: `ans` receives it directly.
- Subtraction of a group, as in `1 - (2 - 3)`: the group's value is negated once, not term by term.
