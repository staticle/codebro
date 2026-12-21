A boolean expression over `t`, `f`, `!`, `&`, `|`, parentheses and commas is guaranteed valid and fully parenthesized, with length up to $2 \cdot 10^4$. Evaluate it.

The naive trap is repeatedly locating the innermost parenthesized group by string search and rebuilding the string - each rewrite copies the whole expression, giving quadratic time and heavy allocation. Recursion is also risky at depth $2 \cdot 10^4$ in languages with small stacks. The grammar is unambiguous and every subexpression is delimited by its own parentheses, so one left-to-right scan with an explicit stack evaluates everything.

## Approach

1. Keep a stack of characters: pending operators `!`, `&`, `|` and evaluated values `t`/`f`.
2. Push `t`, `f`, `!`, `&`, `|` when read. Ignore `(` and `,` - they carry structure that the closing parenthesis already delimits.
3. On `)`: pop the consecutive `t`/`f` values above the matching operator, counting trues and falses; pop the operator; push the result: for `!`, `t` iff the operand was false; for `&`, `t` iff there was no false operand; for `|`, `t` iff there was at least one true operand.
4. Return whether the single remaining value is `t`.

```text
parseBoolExpr(expression):
    stack = []
    for c in expression:
        if c in 't f ! & |': stack.push(c)
        else if c == ')':
            t = f = 0
            while stack.top in 't f':
                v = stack.pop()
                if v == 't': t += 1 else f += 1
            op = stack.pop()
            if op == '!': stack.push(f > 0 ? 't' : 'f')
            if op == '&': stack.push(f == 0 ? 't' : 'f')
            if op == '|': stack.push(t > 0 ? 't' : 'f')
    return stack.top == 't'
```

Because the expression is valid, when a `)` is read the entries directly above its matching operator are exactly that operator's operands, each already reduced to a single `t`/`f`. Reducing them with the operator's truth table is therefore exactly the semantics of the subexpression, and pushing one value preserves the invariant that the stack always represents the partially evaluated expression. Induction over the parse tree shows every group is evaluated correctly, and the final stack holds the value of the whole expression.

## Complexity

- **Time:** $O(n)$ - each character is pushed and popped at most once.
- **Space:** $O(n)$ - the stack can hold the whole expression in the worst case of deep nesting.

## Edge cases

- A bare `t` or `f` - returned directly, no parentheses involved.
- `!(t)` - one operand, negated.
- Single-operand `&` or `|` - the identity cases of the truth tables.
- Deep nesting like `!(!(!(...)))` - the stack depth is the expression length.
- Many operands separated by commas - all values above the operator are collected.
- Mixed operators - each `)` reduces exactly the innermost group.
