We must evaluate an arithmetic expression containing `+ - * /`, parentheses and multi-digit non-negative integers, with integer division truncating toward zero, without using `eval`. The constraints that matter are operator precedence and parentheses; the naive trap is to process the string strictly left to right, which evaluates `2+3*4` as `20`, or to fully expand parentheses first, which is easy to get wrong with unary signs and division.

## Approach

The reference solution is a recursive descent over a queue of characters, one function frame per parenthesis level. Each frame keeps:

- `num`, the number being read;
- `sign`, the operator waiting to be applied to it (initially `+`);
- `stk`, a list of terms.

Scan characters one at a time:

- A digit extends `num` (`num = num * 10 + digit`).
- `(` starts a sub-expression: recurse with the same queue and use the returned value as `num`.
- When the character is an operator, `)` or the input is exhausted, apply the pending `sign` to `num`: `+` pushes `num`, `-` pushes `-num`, `*` multiplies the last term, `/` truncates the last term divided by `num`. Then reset `num = 0` and set `sign` to the current character.
- `)` also breaks the loop; the frame returns the sum of its terms.

```text
eval(q):
    num = 0; sign = '+'; stk = []
    while q is not empty:
        c = q.pop_front()
        if c is a digit: num = num * 10 + digit(c)
        if c == '(': num = eval(q)
        if c in '+-*/)' or q is empty:
            if sign == '+': stk.push(num)
            elif sign == '-': stk.push(-num)
            elif sign == '*': stk.push(stk.pop() * num)
            else: stk.push(trunc(stk.pop() / num))
            num = 0; sign = c
        if c == ')': break
    return sum(stk)
```

The invariant is that when a frame reads an operator, `stk` holds every completed term of that frame with `*` and `/` already folded into the last one, and `num` is the operand just finished. Because `*` and `/` are applied immediately to the previous term while `+` and `-` are only stored, precedence is respected without an explicit parser. A parenthesized group is fully evaluated before its value is treated as an operand, so nesting is handled recursively. Truncation toward zero matters for negative intermediate values, e.g. `-3/2` is `-1`, so use truncating division rather than floor.

## Complexity

- **Time:** `O(n)` - each character is consumed exactly once across all frames.
- **Space:** `O(n)` - terms on the stacks plus one frame per nesting level, bounded by the expression length.

## Edge cases

- No parentheses: `"6-4/2"` gives `6 - 2 = 4`.
- Multi-digit numbers: digits accumulate until a non-digit arrives.
- Nested groups: `"2*(5+5*2)/3+(6/2+8)"` evaluates to 21.
- Division by a negative intermediate: truncate toward zero, not toward negative infinity.
- A trailing digit run with no operator after it is flushed by the `q is empty` condition.
- The expression is guaranteed valid, so no malformed-input handling is needed.
