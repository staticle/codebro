Each array lists coefficients by degree, and we return the coefficients of `A(x) * B(x)`. Both arrays can hold up to `5 * 10^4` entries, so the textbook double loop is the naive trap: about `2.5 * 10^9` multiply-adds. The coefficient magnitudes matter too - each product term is at most `10^6` and up to `5 * 10^4` of them contribute to one coefficient, so entries can reach `5 * 10^10` and must be accumulated exactly, not in 32-bit integers.

## The key observation

The coefficient of `x^t` in the product is `sum(a[i] * b[t-i])` - a convolution. The DFT turns convolution into pointwise multiplication: evaluate both polynomials at the `n`-th roots of unity, multiply the values, and interpolate back.

## Approach

Let `m = len(poly1) + len(poly2) - 1` and round `n` up to the next power of two at least `m`. Zero-pad both arrays to length `n`, run an iterative radix-2 FFT on each (bit-reversal permutation, then butterfly stages with twiddle factors), multiply the spectra pointwise, and run the inverse FFT (opposite angle sign, divide by `n`). The result is the first `m` real parts, rounded to integers. The TypeScript and JavaScript references fall back to the direct loop when the shorter input has at most 64 entries, where FFT overhead would dominate.

```text
m = n1 + n2 - 1
n = 1
while n < m: n *= 2
A = poly1 padded with zeros to n
B = poly2 padded with zeros to n

fft(A, invert=false); fft(B, invert=false)
for i in 0 .. n-1: A[i] *= B[i]
fft(A, invert=true)

return [round(real(A[i])) for i in 0 .. m-1]

fft(a, invert):
    bit-reversal permutation of a
    len = 2
    while len <= n:
        wlen = exp(sign * 2*pi*i / len)      # sign = -1 when inverting
        for each block of len consecutive entries:
            w = 1
            for j in 0 .. len/2-1:
                u = a[block + j]
                v = a[block + j + len/2] * w
                a[block + j] = u + v
                a[block + j + len/2] = u - v
                w *= wlen
        len *= 2
    if invert: divide every entry by n
```

Evaluation is a ring homomorphism, so `A(w^k) * B(w^k) = R(w^k)` for `R = A * B`. Since `n >= m` exceeds the degree of `R`, the inverse transform returns the ordinary convolution with no cyclic wraparound. Coefficients are integers bounded by `5 * 10^10`, far below `2^53`, and the FFT's floating-point error is far smaller than `0.5`, so rounding recovers them exactly.

## Complexity

- **Time:** `O(n log n)` with `n` the next power of two above `n1 + n2 - 1`; the small-input fallback is `O(n1 n2)`.
- **Space:** `O(n)` for the two padded buffers.

## Edge cases

- A length-1 polynomial: plain scalar multiplication, result length equals the other length.
- Trailing zero coefficients are kept: the output always has length `m`, even when the top coefficient is 0.
- Negative coefficients and cancellation are handled by the same arithmetic.
- Internal zeros contribute nothing but must stay in place to preserve degrees.
- Empty input is guarded even though the constraints exclude it.
