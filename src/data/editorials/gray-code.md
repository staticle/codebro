We must return an `n`-bit Gray code: a sequence of all $2^n$ integers from `0` to $2^n - 1$, starting at 0, with every adjacent pair - and the first and last values - differing in exactly one bit. The naive trap is to search: backtrack over permutations or generate binary numbers and filter for the one-bit property. That is exponential work for an answer that has a closed form.

## The key observation

The value `i ^ (i >> 1)` is the binary-reflected Gray code of `i`. It is a bijection on `n`-bit numbers, and consecutive indices produce values that differ in exactly one bit, including the wrap from the last index back to zero.

## Approach

Simply iterate `i` from `0` to `2^n - 1` and emit `i ^ (i >> 1)`. No state is needed beyond the loop counter.

```text
result = []
for i in 0 .. (1 << n) - 1:
    result.append(i ^ (i >> 1))
return result
```

Why consecutive values differ in one bit: let `k` be the position of the lowest zero bit of `i`, so `i` ends in `k` ones. Incrementing flips bits `0` through `k`. For the Gray value, bit `t` equals `i[t] ^ i[t+1]`. Bits above `k` are untouched. At `t = k` the bit `i[k]` flips from 0 to 1 while `i[k+1]` is unchanged, so that Gray bit flips. At `t = k-1` the pair changes from `(1, 0)` to `(0, 1)`, and both have XOR 1. For `t < k-1` both bits change from `(1, 1)` to `(0, 0)`, XOR staying 0. So exactly one bit changes.

Uniqueness: Gray coding is invertible. Given `g = i ^ (i >> 1)`, the bits of `i` are recovered from the top down by `i[t] = g[t] ^ i[t+1]`, or equivalently `i = g ^ (g >> 1) ^ (g >> 2) ^ ...`. Hence distinct indices give distinct values, and there are exactly $2^n$ of them, covering the whole range.

The first value is `0 ^ 0 = 0`. The last is for `i = 2^n - 1`, whose Gray value is `2^(n-1)`, which differs from 0 in exactly one bit. So the cyclic condition holds too.

## Complexity

- **Time:** `O(2^n)` - one constant-time computation per output value.
- **Space:** `O(2^n)` for the returned list; `O(1)` auxiliary.

## Edge cases

- `n = 1`: yields `[0, 1]`, trivially valid.
- `n = 16`: 65536 values, all within the integer range; the shift stays inside `n` bits.
- Any `n`: the result never exceeds `2^n - 1`, since both operands are `n`-bit.
