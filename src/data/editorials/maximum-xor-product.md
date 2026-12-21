Given `a`, `b` and `n`, maximize `(a XOR x) * (b XOR x)` over `0 <= x < 2^n`, returning the result modulo `10^9 + 7`. Since `x` has at most `n` bits, the bits of `a` and `b` at positions `n` and above are untouchable - a fact easy to forget. The traps are enumerating all `2^n` values of `x`, and taking the modulo while comparing candidates: the greedy comparisons need the true magnitudes, and only the final product is reduced.

## The key observation

Fix the high parts `ax = (a >> n) << n` and `bx = (b >> n) << n`. For each bit `i` from `n-1` down to `0`, choosing the bit of `x` decides whether `ax` or `bx` (or both) receives `2^i`:

- If the bits of `a` and `b` at `i` are equal, set the `x` bit to the opposite, so both results get a `1` - strictly better than any alternative.
- If they differ, exactly one result gets the `1`. Give it to whichever of `ax`, `bx` is currently smaller.

## Approach

```text
ax = (a >> n) << n
bx = (b >> n) << n
for i = n-1 down to 0:
    x = bit i of a
    y = bit i of b
    if x == y:
        ax |= 1 << i
        bx |= 1 << i
    else if ax < bx:
        ax |= 1 << i
    else:
        bx |= 1 << i
return ax * bx % (10^9 + 7)
```

When the bits differ, the two options keep the sum `ax + bx` identical - the same `2^i` is added either way - so maximizing the product means minimizing the gap `|ax - bx|`, and handing the bit to the smaller value does exactly that. Higher bits are already fixed and `2^i` exceeds the sum of all lower bits, so no later choice can overturn a decision made at bit `i`. When the bits are equal, both values gain the bit, so both factors grow and the product strictly increases. The greedy therefore makes the optimal choice at every prefix, and by induction `ax * bx` is the maximum. Finally, `(a XOR x)` for the constructed `x` equals `ax` and `(b XOR x)` equals `bx`, so the optimum is attained.

## Complexity

- **Time:** `O(n)` - one pass over the `n` low bits.
- **Space:** `O(1)`.

## Edge cases

- `n = 0`: `x` must be `0`, so the answer is `a * b` modulo the modulus.
- `a = b`: every differing bit is impossible; all low bits are set in both, so `ax = bx`.
- `a` or `b` zero: high parts stay zero and the bits are distributed as described.
- Very large `a`, `b` (below 2^50): 64-bit arithmetic is needed before the modulo.
- The modulus is applied once at the end; comparing reduced values earlier could pick the wrong branch.
