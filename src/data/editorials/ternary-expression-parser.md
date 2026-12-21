We must evaluate a ternary expression such as `T?T?F:5:3`, where conditions are `T`/`F`, values are single digits, `T` or `F`, and conditionals group right-to-left: `cond ? then : else`, with `else` allowed to contain another ternary. The naive trap is to evaluate left-to-right - that is wrong, because `T?2:F?1:3` means `T?2:(F?1:3)`, not `(T?2:F)?1:3`. Matching each `?` to its `:` by scanning forward also works, but a recursive descent on nesting up to `10^4` deep risks a stack overflow. The reference solution instead scans the string backwards with an explicit stack, which evaluates the innermost (rightmost) ternary first, exactly matching right associativity.

## Approach

Reverse the expression and process it character by character:

- A `:` carries no information: its two branch values are already adjacent on the stack, so skip it.
- A `?` means the next character to the left is a condition; raise a flag.
- A `T`/`F`/digit seen without the flag is a value: push it.
- A condition seen with the flag is `T` or `F`. The stack top is the already-evaluated true branch and the entry below it is the false branch (they were pushed in that order when scanning right-to-left). If the condition is `T`, keep the top and discard the one below; if `F`, discard the top. Clear the flag.

Because every operand is one character, no tokenization is needed, and the flag is what distinguishes a `T` used as a condition from a `T` used as a value.

```text
stack = []
expect_condition = false
for c in reverse(expression):
    if c == ':':
        continue
    if c == '?':
        expect_condition = true
    else if not expect_condition:
        stack.push(c)
    else:
        if c == 'T':
            top = stack.pop()
            stack.pop()
            stack.push(top)
        else:
            stack.pop()
        expect_condition = false
return stack.top()
```

Invariant: after processing a suffix of the original expression, the stack holds the values of the maximal subexpressions already evaluated, with the leftmost completed value on top. When a `?` condition is handled, its branches are fully reduced: any nested ternary inside either branch lies to the right of this `?` in the original string, so it was processed earlier. The true branch sits on top because it is pushed after the false branch in reverse order. Selecting one of the two values is therefore exactly the ternary's meaning, and after the outermost condition is resolved a single value remains.

## Complexity

- **Time:** `O(n)` - each character is examined once, and each ternary does a constant amount of stack work.
- **Space:** `O(n)` - the stack can hold many pending branch values in a deeply nested expression.

## Edge cases

- Nesting in the true branch (`T?T?F:5:3`) and in the false branch (`F?1:T?4:5`) both reduce inner-first.
- The result may be `T` or `F`, not only a digit.
- All numbers are one digit, so a character is always a complete operand.
- After evaluating a ternary the flag must be cleared, or the next value would be misread as a condition.
- No spaces appear, but a `:` is never a value, so skipping it is always safe.
