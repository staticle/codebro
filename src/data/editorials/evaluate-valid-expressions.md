Evaluate a nested expression built from integer literals (possibly negative) and calls of the form `add(a,b)`, `sub(a,b)`, `mul(a,b)`, `div(a,b)`, where arguments are themselves expressions. The grammar is simple, so the trap is reaching for `eval`-style evaluation; the reference hand-writes the parser the grammar asks for.

## Approach

Recursive descent over the string with an index. `parse(i)` returns a pair `(value, nextIndex)`. If `expression[i]` is a digit or `'-'`, scan the literal forward and return it; otherwise scan the operator name up to `'('`, recurse for the first argument, skip the comma, recurse for the second, skip the closing `')'`, and apply the operator. The whole expression is `parse(0)`.

```text
parse(i):
    if expression[i] is digit or '-':
        j = i + (1 if expression[i] == '-' else 0)
        while j < len and expression[j] is digit: j += 1
        return (int(expression[i:j]), j)
    j = i
    while expression[j] != '(': j += 1
    op = expression[i:j]
    j += 1
    val1, j = parse(j)
    j += 1                  # skip ','
    val2, j = parse(j)
    j += 1                  # skip ')'
    apply add/sub/mul/div to val1, val2 and return (res, j)
```

The invariant: each `parse` call consumes exactly one valid expression starting at `i` and returns its value together with the index just past it. Since the grammar is unambiguous - an expression is either a literal or `op(expr, expr)` - the composition is deterministic and evaluates bottom-up, exactly mirroring the definition of validity.

## Complexity

- **Time:** `O(L)` - every character is scanned a constant number of times.
- **Space:** `O(d)` recursion depth for nesting depth `d`, at most `O(L)`.

## Edge cases

- A bare negative literal like `"-42"` is a valid top-level expression.
- Deeply nested calls make recursion depth proportional to length; the length cap of `10^5` matters for stack size in strict languages.
- Operator names share prefix letters with nothing else - `add`, `sub`, `mul`, `div` are unambiguous before the `'('`.
- Integer division only ever sees exact divisions, per the constraints.
- Intermediate values fit in a long, so no overflow handling is needed.