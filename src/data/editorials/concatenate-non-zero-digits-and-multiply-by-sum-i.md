Given `n` with $0 \le n \le 10^9$, form `x` by concatenating its non-zero digits in order (or `x = 0` if there are none), let `sum` be the sum of the digits of `x`, and return `x * sum`. One pass over the digits is enough; the only subtlety is building `x` without ever materializing a string.

The trap is in the digit walk. If you pop digits from the right and place each one at the current power of ten whether or not it is zero, a zero still consumes a place and pushes every later digit too far left. A skipped digit must consume nothing: no contribution to `x`, and no advance of the positional weight.

## Approach

Walk `n` from its least significant digit, carrying an accumulator `x` for the reconstructed value, a weight `p` for the next positional slot, and `s` for the digit sum. For each digit `v`, if it is non-zero add it to `s`, add `p * v` to `x`, and multiply `p` by 10; if it is zero, skip it entirely.

```text
p = 1
x = 0
s = 0
while n > 0:
    n, v = divmod(n, 10)
    if v != 0:
        s += v
        x += p * v
        p *= 10
return x * s
```

The invariant is that at any point `x` equals the value of the non-zero digits extracted so far, read in order, and `p = 10^{number of non-zero digits extracted}`. Because zeros never touch `x` or `p`, the surviving digits keep exactly the place values they would have in the concatenation, so when the loop ends `x` is the full concatenated value and `s` is its digit sum; the return is then `x * sum`. If `n = 0` the loop never runs and both `x` and `s` are 0, giving the required 0.

One width note: `x` can reach $999999999$ and `sum` up to $81$, so the product reaches about $8.1 \times 10^{10}$, beyond 32-bit range. The Java reference widens with `1L * x * s`; Python and TypeScript are natively wide enough.

## Complexity

- **Time:** $O(d)$ with $d \le 10$ digits - one constant-work step per digit.
- **Space:** $O(1)$.

## Edge cases

- `n = 0`: no non-zero digits, `x = 0`, answer 0.
- `n = 1000`: only the leading 1 survives, answer $1 \cdot 1 = 1$.
- Zeros interleaved (`10203004`): they are skipped without consuming a place, so `x = 1234`.
- The product exceeds 32-bit range: use 64-bit arithmetic, as the Java reference does.
- Digits are processed right-to-left; the weight `p` restores the left-to-right order automatically.