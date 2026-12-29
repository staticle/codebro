# Queue (linked list)

A linked queue keeps **head** and **tail** pointers so enqueue at the tail and
dequeue at the head are both O(1).

## Controls

- **Values** — `Enqueue values` reads them all in order; `Dequeue`, `Peek`,
  `Is empty` and `Size` act on the live queue.

## Operations

- **enqueue** — link a new node after the tail; the tail advances.
- **dequeue** — advance the head past the front node.
- **peek** — read the head's value.
- **is-empty** — report whether the head pointer is null; O(1).
- **size** — report how many nodes the list holds; O(1) when a count field is
  maintained, an O(n) walk otherwise.
- **clear** — drop every node and reset both pointers; the queue is empty in O(1).

## Complexity

| operation | cost |
| --- | --- |
| enqueue | O(1) |
| dequeue | O(1) |
| peek | O(1) |
| is-empty | O(1) |
| size | O(1) with a count field |
| clear | O(1) |

Without a tail pointer, appending would walk to the end in O(n).

## Applications

Breadth-first search, task queues and buffered I/O.