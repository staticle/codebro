Each bit of the OR is decided independently: bit $i$ of `a | b` is 1 exactly when bit $i$ of `a` or of `b` is 1. Because a flip changes one bit of one number, the total cost is the sum of per-bit costs, and there is never a reason to flip a bit more than necessary. The naive trap is to search over flips globally, but the bitwise structure makes each optimal decision local.

## Approach

For each of the 32 bit positions (the numbers are at most $10^9 < 2^{30}$):

1. Extract `x = (a >> i) & 1`, `y = (b >> i) & 1`, `z = (c >> i) & 1`.
2. If `z == 0`, the OR bit must be 0, so both `x` and `y` must become 0: cost `x + y`.
3. If `z == 1`, at least one of them must be 1: cost 1 if both are 0, otherwise 0.
4. Add the cost to the answer.

```text
ans = 0
for i = 0 .. 31:
    x = bit i of a
    y = bit i of b
    z = bit i of c
    if z == 0:
        ans += x + y
    else:
        ans += 1 if x == 0 and y == 0 else 0
return ans
```

For a single bit, the feasible pairs $(x,y)$ are exactly those with $x \lor y = z$. When $z = 0$ the only feasible pair is $(0,0)$, reached with $x + y$ flips. When $z = 1$ the feasible pairs are $(0,1)$, $(1,0)$ and $(1,1)$; if one of $x, y$ is already 1 the cost is 0, otherwise exactly one flip is needed. These are the minimum costs for that bit, and since a flip acts on one bit at a time, the global optimum is the sum of the per-bit optima. Bits above the operands' highest set bit are zero everywhere and cost nothing.

## Complexity

- **Time:** `O(32)`, i.e. `O(1)` - a fixed number of bit positions.
- **Space:** `O(1)` - a handful of integers.

## Edge cases

- `a | b == c` already: `0`.
- `c` has a 1 where both `a` and `b` are 0: `1` (flip either one).
- `c` has a 0 where both are 1: `2`.
- `c = 0` would force clearing every set bit, costing `popcount(a) + popcount(b)`; the loop handles it even though constraints keep `c ≥ 1`.
- 32 iterations cover the full input range with room to spare.
