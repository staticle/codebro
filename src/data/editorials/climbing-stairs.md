You are on step 0 and need to reach step `n`, moving one or two steps at a time. The answer is the number of distinct move sequences, not the number of steps, so the count grows exponentially with `n` - for `n = 45` it is already in the billions, though it still fits a 32-bit signed integer.

The naive trap is to enumerate sequences recursively: `ways(n) = ways(n - 1) + ways(n - 2)` with `ways(0) = ways(1) = 1`. That recurrence is correct, but a plain recursive implementation recomputes the same suffix counts over and over; the call tree has about $2^n$ nodes even though there are only `n + 1` distinct subproblems.

## The key observation

The last move is either one step or two steps. If it is one step, the prefix is any way to climb `n - 1` steps; if it is two, the prefix is any way to climb `n - 2`. The two cases are disjoint because they end with different moves, so

$$ways(n) = ways(n - 1) + ways(n - 2)$$

This is the Fibonacci recurrence shifted by one, and it only ever looks two values back. Keeping the last two values in two variables turns the recursion into a loop with constant memory.

## Approach

The reference solution walks the recurrence with a rolling pair:

- Start with `a = 0`, `b = 1`.
- Repeat `n` times: compute `next = a + b`, then set `a = b` and `b = next`.
- Return `b`.

```text
a = 0
b = 1
repeat n times:
    next = a + b
    a = b
    b = next
return b
```

After `i` iterations, `a = ways(i - 1)` and `b = ways(i)`, with the sentinel `ways(-1) = 0`. After `n` iterations `b` is exactly `ways(n)`.

Correctness follows by induction on the loop counter. Initially `b = 1 = ways(0)` and `a = 0 = ways(-1)`. If `a = ways(i - 1)` and `b = ways(i)`, the update makes the new `a` equal to `ways(i)` and the new `b` equal to `ways(i - 1) + ways(i) = ways(i + 1)` by the recurrence.

## Complexity

- **Time:** `O(n)` - one addition per loop iteration.
- **Space:** `O(1)` - two integers regardless of `n`.

A top-down memo or a `dp` array would be `O(n)` space; the rolling pair is enough because the recurrence has width two.

## Edge cases

- `n = 1`: one way (a single step).
- `n = 2`: two ways (1+1, 2).
- `n = 45`: `1836311903`, the largest answer under the constraint, still fits a signed 32-bit integer.
- The loop also handles `n = 0` (returns `1`, the empty sequence), though the constraints start at 1.
