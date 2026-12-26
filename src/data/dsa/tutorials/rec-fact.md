# Recursive factorial

**Recursive factorial** is the classic call tree: `fact(n)` cannot finish until
`fact(n - 1)` returns. The recursion descends to a **base case**, then values
unwind back up, each frame multiplying its argument by the result below.

## Controls

- **n** — the argument. Blank means `4`. The trace is rebuilt for whatever you
  type, so the call depth and every returned value follow it.

## Demo walkthrough

The single **trace** operation ("Trace fact(4)") plays the whole recursion in three
phases:

- **descend** — push frames `fact(4) → fact(3) → fact(2) → fact(1)`.
- **base case** — `fact(1) = 1` stops the descent.
- **unwind** — each frame returns `n · fact(n-1)`: 1, 2, 6, 24.

```text
fact(4)
 └ fact(3)
    └ fact(2)
       └ fact(1) = 1
       = 2 · 1 = 2
    = 3 · 2 = 6
 = 4 · 6 = 24
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(n) |
| stack depth | O(n) |

## Applications

The template for every recursive algorithm: base case, recursive descent, and
results combined on the way back up — tree traversals, divide and conquer,
backtracking.