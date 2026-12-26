# Recursive reverse

**Recursive reverse** reverses a string or list by reversing the tail first and
prepending the head on the way back: `rev(s) = rev(s[1:]) + s[0]`. The base case
is the empty string; the result assembles during unwinding, one character per
frame.

## Controls

- **Word** — the string to reverse. Blank means `abcd`. Each activation record
  shows the head character and the tail it will recombine with.

## Demo walkthrough

The single **trace** operation ("Trace rev("abcd")") plays the whole recursion in
three phases:

- **descend** — `rev("abcd") → rev("bcd") → rev("cd") → rev("d") → rev("")`.
- **base case** — `rev("") = ""`.
- **unwind** — prepend the head: `d`, `dc`, `dcb`, `dcba`.

```text
rev("abcd") = rev("bcd") + "a"
            = (rev("cd") + "b") + "a"
            = ((rev("d") + "c") + "b") + "a"
            = ((("d") + "c") + "b") + "a" = "dcba"
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(n) |
| stack depth | O(n) |

## Applications

Reversing linked lists in place, permuting sequences, and any problem where the
answer is "smaller problem + one piece" assembled on the return trip.