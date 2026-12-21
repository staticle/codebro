Given a box's three dimensions and its mass, classify it as `"Bulky"`, `"Heavy"`, `"Both"` or `"Neither"`: it is bulky when any side is at least $10^4$ or the volume is at least $10^9$, and heavy when the mass is at least $100$. The only real trap is the volume: with sides up to $10^5$ it reaches $10^{15}$, which overflows 32-bit integers in fixed-width languages, so the product must be computed in 64-bit (or arbitrary precision) before comparing with $10^9$.

## Approach

Evaluate the two predicates independently, then combine them:

1. Compute `v = length * width * height`.
2. `bulky` is true if any of the three sides is `>= 10000` or `v >= 10^9`.
3. `heavy` is true if `mass >= 100`.
4. Treat the two booleans as bits - `heavy` in the high bit, `bulky` in the low bit - and index a four-entry table.

```text
v = length * width * height
bulky = (length >= 10000 or width >= 10000 or height >= 10000 or v >= 10^9)
heavy = (mass >= 100)
return ["Neither", "Bulky", "Heavy", "Both"][2 * heavy + bulky]
```

The table lookup is not a heuristic: there are exactly four combinations of the two independent predicates, and the problem statement assigns one label to each. Index `0` (`Neither`), `1` (`Bulky` only), `2` (`Heavy` only) and `3` (`Both`) match the stated rules one to one, so the returned string is correct by case analysis. The dimension test uses `any`, which short-circuits, but since the volume is computed before it, the order does not matter for correctness.

## Complexity

- **Time:** $O(1)$ - a fixed number of multiplications and comparisons.
- **Space:** $O(1)$ - two booleans and a four-element table.

## Edge cases

- A side exactly $10^4$ counts as bulky (`>=`, not `>`).
- Volume exactly $10^9$ counts as bulky.
- Mass exactly $100$ counts as heavy.
- Huge volume with small sides: e.g. `10^5 x 10^5 x 10^5` is bulky through the volume test even though every side is below $10^4$ - use a 64-bit product.
- All sides tiny and light mass: returns `"Neither"`.
