There are `n` houses in a row, each painted one of three colors, with a cost per house and color, and no two adjacent houses may share a color. Minimize the total cost. The naive trap is enumerating colorings: three choices for the first house and two for each later one gives $3 \cdot 2^{n-1}$ assignments, hopeless for $n = 100$; even the full `n x 3` DP table is more than needed, since each row depends only on the previous row.

## Approach

Track three numbers - the minimum cost of painting the houses seen so far with the last house red, green, or blue. Before any house they are all `0`. For each cost triple `[cr, cg, cb]`, a red house must follow a green or blue one, so the new red value is `cr + min(green, blue)`, and symmetrically for the other colors. Assign all three simultaneously from the old values.

```text
r = g = b = 0
for [cr, cg, cb] in costs:
    r, g, b = min(g, b) + cr, min(r, b) + cg, min(r, g) + cb
return min(r, g, b)
```

The simultaneous assignment matters: in C++ the reference copies the old values first, and in Python the tuple assignment evaluates the right side before rebinding. Updating one at a time would let a house use its own color's new value as if it were the previous house's.

By induction, after processing `t` houses, `r`, `g`, `b` are the minimum costs of all valid paintings of those `t` houses ending in each color. The base `t = 0` is `0` for the empty prefix. For the step, any valid painting of `t + 1` houses ending in red is a valid painting of `t` houses ending in green or blue plus the red cost; minimizing over the two possibilities gives `cr + min(g, b)`, and no other constraint links to earlier houses. The final answer minimizes over the last color, since nothing follows it.

## Complexity

- **Time:** `O(n)` - one constant-time update per house.
- **Space:** `O(1)` - only the three running costs are kept.

## Edge cases

- One house: returns the cheapest of its three costs.
- Ties between colors: `min` picks either; the cost is the same.
- All costs equal: the result alternates colors and totals `n` times the cost.
- Increasing house count never changes the logic; each house has exactly three entries.
- Costs are positive, so no cancellation or negative-cost tricks are needed.
