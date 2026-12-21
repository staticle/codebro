Evaluate an expression with `+`, `-`, `*`, `/` and spaces, with no parentheses, where division truncates toward zero. The length reaches $3 \cdot 10^5$ and the answer fits 32 bits. The naive trap is evaluating strictly left to right, which gives `3 + 2 * 2 = 10` instead of `7`; the other traps are using a division that floors (like Python's `//` on negatives) when the statement demands truncation toward zero, and forgetting that the final number has no operator after it.

## Approach

The reference solution keeps a stack of additive terms and reduces each multiplicative group as soon as its right operand is complete. `sign` stores the operator seen before the current number (starting as `+`), and `v` accumulates the number being read.

For each character: if it is a digit, extend `v = v * 10 + digit`. If it is an operator, or the last character of the string, apply the previous operator to `v`:

- `+`: push `v`.
- `-`: push `-v`.
- `*`: push `pop() * v`.
- `/`: push `trunc(pop() / v)`.

Then set `sign` to the current operator and reset `v = 0`. The answer is the sum of the stack.

```text
stack = []
v = 0, sign = '+'
for i in 0 .. len(s) - 1:
    c = s[i]
    if c is a digit: v = v * 10 + digit
    if i == len(s) - 1 or c is one of '+-*/':
        if sign == '+': push v
        if sign == '-': push -v
        if sign == '*': push pop() * v
        if sign == '/': push trunc(pop() / v)
        sign = c
        v = 0
return sum(stack)
```

The invariant is that after each operator is processed, the stack holds the additively separated terms of the prefix read so far, each already fully reduced: `*` and `/` collapse the top term with the new number immediately, while `+` and `-` only record a signed term for the final sum. Since multiplication and division bind tighter, no later operator can change an earlier reduced term. Summing at the end applies all additions. Handling the last index as if an operator followed ensures the final operand is committed.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per character.
- **Space:** $O(n)$ for the stack in the worst case (an expression of all `+`/`-` terms); fewer entries when multiplication collapses them.

## Edge cases

- A single number: committed at the last index and returned.
- Spaces: ignored, they never affect `sign` or `v`.
- Division truncating toward zero, as in `14 - 3 / 2 = 13`: use truncation, not floor.
- Chained multiplication and division: each collapses into the same top term.
- No parentheses: precedence is the only structure to track.
