Two registers start at `x = 1`, `y = 0`; `A` doubles `x` and adds `y`, `B` doubles `y` and adds `x`; return `x + y` at the end. With at most 10 commands there is nothing to optimize - the whole game is a single pass. The naive trap is overthinking it, or updating both registers from stale values so that one command accidentally behaves like two.

## The key observation

Both commands exactly double the sum: after `A`, `(2x + y) + y = 2(x + y)`; after `B`, `x + (2y + x) = 2(x + y)`. So the answer is always $2^{|s|}$, and the registers stay tiny - no overflow concerns in any language. The reference still tracks the individual registers, which is the faithful simulation and keeps the door open for other queries.

## Approach

```text
x = 1, y = 0
for c in s:
    if c == 'A': x = 2*x + y
    else: y = 2*y + x
return x + y
```

By induction on the prefix length, `(x, y)` after processing a prefix equals the game state defined by the rules: the base case is the initial state `(1, 0)`, and each step applies exactly one of the two documented updates. Since `s` contains only `A` and `B`, the `else` branch is exactly command `B`. The sum invariant then gives the closed form `x + y = 2^{|s|}` as a cross-check, and the returned value is the final sum the problem asks for.

## Complexity

- **Time:** $O(|s|)$ - one constant-time step per command.
- **Space:** $O(1)$ - two registers.

## Edge cases

- Empty `s`: no commands, `x + y = 1`.
- `"A"` and `"B"`: both return `2`, since either command turns `(1, 0)` into a state with sum `2`.
- `"AA"`: `x` becomes `2`, then `4`; answer `4`.
- `"AB"`: `(2, 0)` then `(2, 2)`; answer `4` (the example).
- Maximum length 10: answer `1024`, far inside every integer type.
