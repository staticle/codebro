# Simple stack

The **simple stack** is UBC visualiser's `SimpleStack` page — the same LIFO
array as the full stack, offering the complete method set: push, pop, peek,
is-empty, size and clear.

## Controls

- **Values** — `Push values` reads them all in order; `Pop`, `Peek`, `Is empty`
  and `Size` act on the live stack.

## Operations

- **push** — place a value on top of the stack.
- **pop** — remove and return the value on top.
- **peek** — read the value on top without removing it.
- **is-empty** — report whether the stack holds nothing; O(1), it reads the size.
- **size** — report how many elements the stack holds.
- **clear** — wipe the stack back to empty; an empty stack has nothing to clear.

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
| peek | O(1) |
| is-empty | O(1) |
| size | O(1) |
| clear | O(1) |

## Applications

Undo history, expression evaluation, the call stack itself, and back/forward
navigation — anywhere the last thing wins.