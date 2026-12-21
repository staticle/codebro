Concatenate the binary representations of `1` through `n` and return the resulting value modulo $10^9+7$. For `n = 10^5` the concatenation is over a million bits long, so the naive traps are building the giant string or big integer first (slow, and impossible in fixed-width languages) and computing the bit length with floating-point `log2`, which can be off by one at powers of two.

## Approach

Build the answer incrementally, one number at a time. Suppose `ans` already holds the value of the concatenation of `1..i-1` modulo `M`. Appending `i` means shifting `ans` left by the number of bits in `i`, then placing `i` in the freed low bits:

1. `b = bit_length(i)`, the exact number of bits of `i`.
2. `ans = ((ans << b) | i) % M`.

The bitwise OR is an addition here: after the shift, the low `b` bits are zero and `i < 2^b`, so `i` occupies exactly those bits without carry. Taking the modulo every iteration keeps `ans` small.

```text
mod = 10^9 + 7
ans = 0
for i in 1..n:
    b = bit_length(i)
    ans = ((ans << b) | i) mod mod
return ans
```

By induction, after iteration `i` the value `ans` is congruent modulo `M` to the integer whose binary form is `bin(1) + bin(2) + ... + bin(i)`. The base is empty, value 0. The step is exact because the concatenation of a bit string `A` with `bin(i)` has value `A * 2^b + i`, and `i < 2^b` makes the OR equal to the addition. Reduction modulo `M` commutes with shifting and adding, so the stored value stays congruent to the true concatenation. At the end `i = n` gives the required answer.

## Complexity

- **Time:** `O(n)` - one constant-time bit-length computation, shift, OR and modulo per number.
- **Space:** `O(1)` - a single running value.

## Edge cases

- `n = 1`: returns 1.
- `n = 3`: `"1" + "10" + "11" = "11011"`, returns 27.
- Powers of two: `bit_length` jumps exactly at these points, and the exact integer computation handles it.
- `n = 12`: the answer exceeds 32 bits before the modulo, so the reduction each step matters.
- Large `n`: the modulo keeps intermediate values below `M`, so no overflow occurs in 64-bit arithmetic.
