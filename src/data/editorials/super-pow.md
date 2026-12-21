Compute $a^b \bmod 1337$ where `a` is an ordinary integer but `b` arrives as an array of digits - up to 2000 of them. The exponent is astronomically large, so neither `a ** b` nor a loop of `b` multiplications is remotely feasible, and in most languages `b` cannot even be parsed into a machine integer. The naive trap is to convert the digit array to a number first; in fixed-width languages that silently overflows, and with arbitrary precision it builds a gigantic exponent only to throw it away. The constraint that matters is `b.length <= 2000` together with the modulus: all arithmetic can stay modulo 1337.

## The key observation

Write `b = 10 * q + d`, where `d` is its last digit. Then

$$a^b = (a^q)^{10} \cdot a^d$$

and modular arithmetic distributes over multiplication, so the identity holds mod 1337. Digits can therefore be consumed from the least significant end: fold in the contribution of one digit as `a^d`, then raise the working base to the tenth power and move on.

## Approach

Maintain `ans`, the product so far, and `a`, the value $a^{10^t} \bmod 1337$ after `t` processed digits.

- Start with `ans = 1` (the empty exponent is 0) and `a` as given.
- For each digit `e` of `b` from right to left, multiply `ans` by `a^e mod 1337` (fast exponentiation; `e <= 9`, so at most four squarings), then replace `a` by `a^10 mod 1337` for the next position.
- Return `ans`.

```text
ans = 1
for e in reverse(b):
    ans = ans * power(a, e) mod 1337    # power(x, e) = x^e mod 1337 by repeated squaring
    a = power(a, 10) mod 1337
return ans
```

Invariant: after processing the last `t` digits, `a` equals $a^{10^t} \bmod 1337$ and `ans` equals $a^{s} \bmod 1337$, where `s` is the number formed by those `t` digits. The base case is `t = 0`. Each step multiplies in $(a^{10^t})^e = a^{e \cdot 10^t}$, then raises the base to the tenth power, preserving the invariant for `t + 1`. When all digits are consumed, `s = b`, so `ans` is $a^b \bmod 1337$ - exactly the required value, since every multiplication is reduced modulo 1337.

## Complexity

- **Time:** `O(len(b) * log 10)` modular multiplications, i.e. `O(len(b))` - at most four squarings per digit.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `b = [0]`: exponent 0, returns 1 even though `a` may be large.
- `a = 1`: every digit contributes 1, returns 1.
- `a` divisible by 1337: for a positive exponent the result is 0.
- No leading zeros in `b`, but trailing zeros are common and handled - each multiplies by `a^0 = 1` and lifts the base.
- Intermediate products must be reduced after every multiplication; the TypeScript reference uses `BigInt` because that is the language's safe way to express it.
