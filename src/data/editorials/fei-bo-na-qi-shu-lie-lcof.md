Return the `n`-th Fibonacci number, where `F(0) = 0`, `F(1) = 1` and `F(n) = F(n-1) + F(n-2)`, reduced modulo `10^9 + 7`. `n` is at most 100. The naive trap is transcribing the recurrence directly into recursion: it recomputes the same terms exponentially often (about `2^n` calls). A second trap is skipping the modulus: `F(100)` is about `3.5 * 10^20`, which overflows 64-bit integers, and the intended answer is the residue, not the value.

## Approach

Keep only the last two terms. Start with `a = 0` (`F(0)`) and `b = 1` (`F(1)`), and repeat `n` times:

1. compute `c = (a + b) mod M`;
2. shift: `a = b`, `b = c`.

After the loop `a` holds `F(n) mod M`.

```text
a = 0; b = 1; M = 1000000007
repeat n times:
    c = (a + b) mod M
    a = b
    b = c
return a
```

The loop invariant is that after `t` iterations `a = F(t) mod M` and `b = F(t+1) mod M`. It holds for `t = 0` by the definitions of `F(0)` and `F(1)`, and one iteration turns `(F(t), F(t+1))` into `(F(t+1), F(t) + F(t+1)) = (F(t+1), F(t+2))`, reduced modulo `M`. After `n` iterations `a` is the requested residue. Reducing at every step is safe because the residue of a sum depends only on the residues of the operands: `(x + y) mod M = ((x mod M) + (y mod M)) mod M`. It is also cheap: `a` and `b` are below `M`, so `a + b < 2 * 10^9 + 14`, which still fits in a signed 32-bit integer.

## Complexity

- **Time:** `O(n)` - one constant-time iteration per step, and `n <= 100`.
- **Space:** `O(1)` - three scalars.

## Edge cases

- `n = 0`: the loop does not run and the answer is 0.
- `n = 1`: one iteration leaves `a = 1`.
- Values near the modulus: the statement's example, a raw result of `1000000008`, is returned as 1.
- Languages with 32-bit `int` are safe because both addends are already reduced; the C reference uses `long long` for extra headroom anyway.
