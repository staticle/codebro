We must count tilings of a $2 \times n$ board with $2 \times 1$ dominoes and L-shaped trominoes (three squares forming a $2 \times 2$ block minus one corner), modulo $10^9 + 7$. A brute-force placement search is exponential, but the board is only two rows high, so everything that crosses a vertical cut fits in a handful of profiles - which is exactly what the reference solution's four-state dynamic program exploits.

## Approach

Process the board column by column. Let `f[s]` be the number of partial tilings whose boundary profile is `s`: profile 0 is a flush boundary, profiles 1 and 2 mean one square of the next column is already covered (top or bottom), and profile 3 means both are. Each new column transforms the vector by the fixed update below. A column can always be completed back to a flush boundary, in exactly one way from each profile; a flush boundary can start two horizontal dominoes (profile 3); a single overhang either completes or turns into the other single overhang; and a double overhang completes or leaves either single overhang.

```text
f = [1, 0, 0, 0]
repeat n times:
    g[0] = (f[0] + f[1] + f[2] + f[3]) mod M
    g[1] = (f[2] + f[3]) mod M
    g[2] = (f[1] + f[3]) mod M
    g[3] = f[0]
    f = g
return f[0]
```

`f[0]` after `i` columns is the number of complete tilings of the $2 \times i$ board, and the sequence it produces, $1, 1, 2, 5, 11, 24, \dots$, is the well-known tiling count.

That count satisfies $a(n) = 2a(n-1) + a(n-3)$, which explains what the profile DP computes. Let $a(n)$ be the tilings of $2 \times n$ and $b(n)$ the tilings of $2 \times n$ with the top-left square already covered. Looking at the first column: a vertical domino leaves $a(n-1)$; two horizontals leave $a(n-2)$; a tromino in either orientation leaves a notch, contributing $2b(n-1)$. So $a(n) = a(n-1) + a(n-2) + 2b(n-1)$. For the notch, the empty square below it is covered either by a horizontal domino, moving the notch one column right ($b(n-1)$), or by a tromino that finishes two columns ($a(n-2)$), so $b(n) = b(n-1) + a(n-2)$. Subtracting consecutive equations gives $a(n) - a(n-1) = a(n-1) - a(n-3) + 2a(n-3)$, the recurrence. With $a(0) = 1$, $a(1) = 1$, $a(2) = 2$, the profile DP reproduces it exactly.

## Complexity

- **Time:** $O(n)$ - a constant-size update per column.
- **Space:** $O(1)$ - two arrays of four entries.

## Edge cases

- `n = 1`: one tiling (a single vertical domino), a tromino does not fit.
- `n = 2`: two tilings (two vertical dominoes or two horizontals).
- `n = 3`: five tilings, including the two that use a tromino.
- Large answers: every update is reduced modulo $10^9 + 7$, so the values never exceed the machine integer range.
- `n = 1000`: the loop stays linear, no board is ever materialized.
