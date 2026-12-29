# Queue (array)

A **queue** is first-in-first-out (FIFO): elements leave in the order they arrived.
The front is dequeued, the tail is enqueued. UBC's QueueArray is a genuine ring
buffer and so is ours: a fixed row of `SIZE = 15` slots with `head` and `tail`
pointers that wrap modulo SIZE, and one slot always kept empty so full and empty
stay distinguishable.

## Controls

- **Values** — `Enqueue values` reads them all in order; `Dequeue`, `Peek`,
  `Is empty` and `Size` act on the live ring.

## Operations

- **enqueue** — write at `tail`, then `tail = (tail + 1) % SIZE`; refused with a
  caption when the ring is full, i.e. `(tail + 1) % SIZE == head`.
- **dequeue** — clear the slot at `head` and advance `head`; O(1), no shifting.
- **peek** — read the slot at `head` without removing it.
- **is-empty** — report whether `head === tail`; O(1), the pointers say it all.
- **size** — report the occupied slot count, `(tail - head + SIZE) % SIZE`.
- **clear** — reset `head` and `tail` to 0 and empty every slot.

The index strip above the row and the head/tail pointers below it mirror UBC's
own labels; wrap-around is visible because tail returns to slot 0 after 14.

## Complexity

| operation | cost |
| --- | --- |
| enqueue | O(1) |
| dequeue | O(1) |
| peek | O(1) |
| is-empty | O(1) |
| size | O(1) |
| clear | O(1) |

A naive array queue shifts every element on dequeue, which is O(n); the ring
keeps all three O(1).

## Applications

Job scheduling, breadth-first search and printer spoolers are queues.