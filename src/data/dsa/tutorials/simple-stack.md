# Simple stack

The **simple stack** is the smallest useful stack: a push and a pop, nothing
else. It is UBC visualiser's `SimpleStack` page — the same LIFO array as the
full stack, stripped down to the two operations that define it.

## Operations

- **push** — place a value on top of the stack.
- **pop** — remove and return the value on top.

```text
push 42   [42]
push 7    [42, 7]
pop       7 leaves → [42]
```

## Complexity

| operation | cost |
| --- | --- |
| push | O(1) |
| pop | O(1) |

## Applications

Undo history, expression evaluation, the call stack itself, and back/forward
navigation — anywhere the last thing wins.