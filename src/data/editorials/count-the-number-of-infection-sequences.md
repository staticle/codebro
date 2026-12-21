`n` people stand in a line, `sick` lists the initially infected positions in sorted order, and at every step one uninfected person adjacent to an infected person becomes infected. An infection sequence is the order in which the remaining people get infected; count them modulo `10^9+7`. `n` reaches 10^5, so simulating sequences or permuting people is out. The structure is that the uninfected people form independent gaps whose orders can be interleaved freely.

## The key observation

Cut the uninfected people into gaps: the left end before the first sick person, the right end after the last one, and the interior gaps between consecutive sick people. Infections in different gaps never interfere - a step is valid in a gap exactly when that gap's own order is valid - so a global sequence is a choice of one valid order per gap plus an interleaving of those orders.

- An end gap has a single front (the sick person beside it), so its order is forced: 1 possibility.
- An interior gap of size `g` has two fronts. Each of the first `g-1` infections may come from either side, and the final cell is forced, giving `2^(g-1)` orders.

With `s` total uninfected people, the interleavings number `s! / prod(gap!)`. Multiplying by the internal orders gives `ans = s! / prod(gap!) * prod(2^(g-1))` over interior gaps.

## Approach

```text
gaps[0] = sick[0]
gaps[m] = n - sick[m-1] - 1
gaps[i] = sick[i] - sick[i-1] - 1   for 1 <= i < m
s = sum(gaps)
ans = s! * prod(inverse(gaps[i]!)) mod MOD
for i in 1 .. m-1:
    if gaps[i] > 1:
        ans = ans * 2^(gaps[i]-1) mod MOD
return ans
```

Factorials are precomputed up to `n`; each inverse factorial uses Fermat's little theorem (`a^(MOD-2)`), and powers of two use fast exponentiation.

The count is a product of three independent factors. Every global sequence maps to a tuple of per-gap orders and an interleaving, and every such tuple is valid, so the map is a bijection. The multinomial `s! / prod(gap!)` counts the interleavings, `2^(g-1)` counts each interior gap's orders (the factor is 1 for `g` of 0 or 1, which is why the loop skips them), and each end gap contributes exactly 1.

## Complexity

- **Time:** `O(n)` factorial precomputation plus `O(m log MOD)` for the modular powers, with `m <= n`.
- **Space:** `O(n)` for the factorial table.

## Edge cases

- No interior gaps (one sick person, or sick people all adjacent): the answer is a pure multinomial.
- Interior gap of size 1: factor `2^0 = 1`.
- Gap of size 0: skipped, so `2^(-1)` is never requested.
- Sick people at both ends: the two end gaps are 0.
- `n - 1` people initially sick: `s = 1`, answer 1.
- Large `s`: the factorial is reduced modulo the prime at every multiplication.
