# Stack (array)

A **stack** is a last-in-first-out (LIFO) container: the element added most recently
is the first one removed. Backing it with a contiguous array gives O(1) push and pop
because both happen at one end — the top.

## Controls

- **Values** — `Push values` reads them all in order; `Pop`, `Peek`, `Is empty`
  and `Size` act on the live stack.

## Operations

- **push** — place a value on top; the top index moves up by one.
- **pop** — remove and return the top value.
- **peek** — read the top value without removing it.
- **is-empty** — report whether the stack holds nothing; O(1), it reads the size.
- **size** — report how many elements the stack holds.
- **clear** — wipe the stack back to empty; an empty stack has nothing to clear.

```text
push 42   [42]
push 7    [42 7]
pop       [42]        // returns 7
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

Undo history, the call stack of a recursive program, expression evaluation and
depth-first search all behave like stacks.