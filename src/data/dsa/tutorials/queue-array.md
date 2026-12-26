# Queue (array)

A **queue** is first-in-first-out (FIFO): elements leave in the order they arrived.
The front is dequeued, the tail is enqueued.

## Controls

- **Values** — `Enqueue values` reads them all in order; `Dequeue` and `Peek`
  act on the live buffer.

## Operations

- **enqueue** — append at the tail.
- **dequeue** — remove and return the front.
- **peek** — read the front without removing it.
- **clear** — wipe the queue back to empty; an empty queue has nothing to clear.

## Complexity

| operation | cost |
| --- | --- |
| enqueue | O(1) amortised |
| dequeue | O(1) |
| peek | O(1) |

A naive array queue shifts every element on dequeue, which is O(n); ring buffers
and linked queues keep it O(1).

## Applications

Job scheduling, breadth-first search and printer spoolers are queues.