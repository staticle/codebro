A street has `n` plots on each side, and houses may be placed so that no two houses are adjacent on the same side. Houses at the same index on opposite sides are allowed, so the two sides are completely independent: the answer is the square of the number of valid arrangements for one side. That one-side problem is binary strings of length `n` with no two adjacent ones - a Fibonacci count - so the only real work is a two-state recurrence. Enumerating the `2^n` placements per side is the trap; `n` can be 10^4.

## Approach

- Let `f[i]` be the number of valid arrangements of the first `i + 1` plots where plot `i` holds a house, and `g[i]` where it is empty.
- `f[0] = g[0] = 1` for a single plot.
- A house at plot `i` forces plot `i - 1` empty: `f[i] = g[i - 1]`.
- An empty plot `i` can follow anything: `g[i] = f[i - 1] + g[i - 1]`.
- The one-side total is `f[n - 1] + g[n - 1]`; square it modulo `10^9 + 7` for the two independent sides.

```text
mod = 1e9 + 7
f[0] = 1; g[0] = 1
for i in 1..n-1:
    f[i] = g[i-1]
    g[i] = (f[i-1] + g[i-1]) % mod
v = (f[n-1] + g[n-1]) % mod
return v * v % mod
```

The recurrence is correct because every arrangement has a unique last-plot state, and the two cases partition all arrangements: ending with a house permits exactly the arrangements ending empty one plot earlier, while ending empty permits all arrangements of the shorter prefix. This is the Fibonacci recurrence, giving 2, 3, 5, 8, ... for `n = 1, 2, 3, 4`. For the full street, choosing an arrangement on each side independently determines a complete placement, and every placement decomposes into such a pair, so multiplying the per-side counts (squaring, since both sides have the same length) is exact. The modulo can be applied at each step because sums and products commute with it.

## Complexity

- **Time:** `O(n)` - one pass over the plots.
- **Space:** `O(n)` for the two arrays; two rolling variables reduce it to `O(1)`.

## Edge cases

- `n = 1`: four placements (none, left, right, both), so `2^2 = 4`.
- `n = 2`: `3^2 = 9`.
- Houses at the same index on opposite sides are legal; only same-side adjacency is forbidden.
- Large `n` overflows without the modulo, so reduce at every step.
- The final square must be reduced again after multiplication.
