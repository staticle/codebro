# Queue (linked list)

A linked queue keeps **head** and **tail** pointers so enqueue at the tail and
dequeue at the head are both O(1).

## Controls

- **Values** — `Enqueue values` reads them all in order; `Dequeue` and `Peek`
  act on the live queue.

## Operations

- **enqueue** — link a new node after the tail; the tail advances.
- **dequeue** — advance the head past the front node.
- **peek** — read the head's value.
- **clear** — drop every node and reset both pointers; the queue is empty in O(1).

## Complexity

| operation | cost |
| --- | --- |
| enqueue | O(1) |
| dequeue | O(1) |
| peek | O(1) |
| clear | O(1) |

Without a tail pointer, appending would walk to the end in O(n).

## Applications

Breadth-first search, task queues and buffered I/O.