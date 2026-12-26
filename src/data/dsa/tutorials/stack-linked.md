# Stack (linked list)

A stack implemented as a singly linked list pushes and pops at the **head**, so both
stay O(1) without ever resizing an array.

## Controls

- **Values** — `Push values` reads them all in order; `Pop` and `Peek` act on
  the live stack.

## Operations

- **push** — allocate a node pointing at the current head; the new node is the head.
- **pop** — drop the head node; the head becomes its successor.
- **peek** — read the head's value.
- **clear** — drop every node and reset the head; the list is empty in O(1).

## Complexity

| operation | cost |
| --- | --- |
| push | O(1) |
| pop | O(1) |
| peek | O(1) |
| clear | O(1) |

Pushing at the tail would force an O(n) walk to find it, which is why linked stacks
always operate at the head.

## Applications

Same as the array stack: undo, call stacks, expression evaluation.