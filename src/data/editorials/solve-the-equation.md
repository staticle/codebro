Solve a linear equation containing only integers, `x`, `+`, `-` and a single `=`, returning `"x=#"`, `"No solution"` or `"Infinite solutions"`. The equation is always linear, so the whole problem is careful parsing. The naive traps are splitting on `+` and `-` naively (the sign belongs to the term), forgetting that a bare `x` or `-x` has coefficient 1 or -1, and treating `0x = 0` like `0x = 1`. Since the statement guarantees an integer solution when it is unique, exact integer division is safe.

## Approach

Reduce each side to a pair `(coefficient of x, constant)`.

- If the side does not start with `-`, prepend `+` so every term has an explicit sign.
- Walk the side: read the sign, then consume characters up to the next `+` or `-`. If the token ends in `x`, add `sign * coefficient` to the x count, where an empty coefficient means 1. Otherwise add `sign * value` to the constant.

After parsing both sides as $(x_1, y_1)$ and $(x_2, y_2)$, the equation is $x_1 x + y_1 = x_2 x + y_2$, that is, $(x_1-x_2)x = y_2-y_1$.

- If $x_1 = x_2$: the equation is either always true ($y_1 = y_2$, infinite solutions) or never true (no solution).
- Otherwise $x = (y_2-y_1)/(x_1-x_2)$, an integer by the constraints.

```text
parse(side):
    if side[0] != '-': side = '+' + side
    x = 0; const = 0; i = 0
    while i < len(side):
        sign = +1 if side[i] == '+' else -1
        i += 1
        j = i
        while j < len(side) and side[j] not in '+-': j += 1
        token = side[i:j]
        if token ends with 'x':
            x += sign * (int(token without 'x') if longer than 1 else 1)
        else:
            const += sign * int(token)
        i = j
    return x, const

(x1, y1) = parse(left of '=')
(x2, y2) = parse(right of '=')
if x1 == x2:
    return "Infinite solutions" if y1 == y2 else "No solution"
return "x=" + str((y2 - y1) // (x1 - x2))
```

Each side is a signed sum of terms of the form $kx$ or $k$, so `parse` accumulates exactly that side's x coefficient and constant: the synthetic leading `+` makes the sign uniform, and the token scan stops at the next operator, so no term is split or merged. Rewriting the equality as $(x_1-x_2)x = y_2-y_1$ is an algebraic identity. If the coefficient is zero the equality is independent of $x$ and holds for every $x$ or for none. Otherwise there is exactly one solution, computed by the division; the problem guarantees it is an integer, so floor division is exact.

## Complexity

- **Time:** $O(n)$ for an equation of length $n$ - each character is scanned once.
- **Space:** $O(n)$ for the signed copy and the tokens, or $O(1)$ extra with index scanning.

## Edge cases

- `"x=x"`: infinite solutions.
- `"x=x+1"`: no solution.
- `"2x=x"`: `"x=0"`.
- `"x+5-3+x=6+x-2"`: `"x=2"`.
- `"-x=1"`: `"x=-1"`, the token is just `x` with sign `-`.
- `"0x=0"`: infinite; `"0x=1"`: no solution.
- A side already starting with `-`: no synthetic `+` is added.
- Multi-digit coefficients and constants up to 100.
- `"x=0"`: `"x=0"`.
