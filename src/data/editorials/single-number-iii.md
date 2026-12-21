Every number appears exactly twice except two, which appear once; return those two in any order. The array can hold $3 \times 10^4$ values and the problem demands linear time with constant extra space. The naive answer is a frequency map, which is linear time but `O(n)` space and therefore disallowed. The second trap is assuming XOR alone finishes the job: XOR of everything gives `a ^ b`, the combined value, which does not determine either element.

## The key observation

XOR of all values cancels every pair, leaving `xs = a ^ b`. Since `a != b`, `xs != 0`, so it has at least one set bit. Take its lowest set bit `lb = xs & -xs`. `a` and `b` differ at that bit, so exactly one of them has it set. XORing all numbers that have `lb` set cancels their pairs and leaves that one element.

## Approach

1. XOR the whole array into `xs`.
2. Isolate the lowest set bit: `lb = xs & -xs`.
3. XOR every `x` with `(x & lb) != 0` into `a`.
4. Recover the other singleton as `b = xs ^ a`.
5. Return `[a, b]`.

```text
xs = 0
for x in nums: xs ^= x

lb = xs & -xs
a = 0
for x in nums:
    if x & lb: a ^= x

b = xs ^ a
return [a, b]
```

Pairs contribute $x \oplus x = 0$ to `xs`, so `xs = a ^ b`. Because `a != b`, `xs` is non-zero and `lb` exists; at bit `lb`, `a` and `b` differ. Every duplicated value has the same bit at `lb` as its twin, so both copies land in the same group and cancel; the singleton whose bit is set survives as `a`, and `b` follows from `a ^ b ^ a = b`. The return order is arbitrary.

## Complexity

- **Time:** `O(n)` - two passes, constant work each.
- **Space:** `O(1)` - two accumulators and `lb`.

## Edge cases

- Exactly two elements, `[-1, 0]`: returns both.
- `INT_MIN` present: negating it overflows 32-bit signed arithmetic; use bitwise operations on unsigned values or a wider type (the C++ reference goes through `long long`).
- Negative values: two's complement needs no special case.
- `[0, 1]` may return `[1, 0]`; order does not matter.
- The two singletons always differ, so `xs` is never zero and `lb` is always defined.
