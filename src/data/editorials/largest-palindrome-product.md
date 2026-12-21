Find the largest palindrome that is a product of two `n`-digit numbers, returned modulo 1337. The bound `n <= 8` rules out enumerating factor pairs: there are about `10^8` `n`-digit numbers, so pairs are on the order of `10^16`. The naive trap is iterating products from the top and testing palindromicity, or applying the modulo too early. The trick is to iterate palindromes instead of products.

## Approach

- Set `mx = 10^n - 1`, the largest `n`-digit number.
- For `a` from `mx` down to `mx//10 + 1`, mirror `a`'s digits to build an even-length palindrome `x` (`99 -> 9999`, `123 -> 123321`). This generates them in strictly decreasing order.
- For `t` from `mx` down while `t*t >= x`: if `t` divides `x`, return `x % 1337`. Both factors are `n`-digit: `t >= 10^(n-1)`, and the cofactor `x/t >= 10^(n-1)` since `x` has `2n` digits and `t <= mx`.
- If nothing is found, return 9.

```text
mx = 10^n - 1
for a from mx down to mx//10 + 1:
    x = palindrome formed by appending reverse of a to a
    t = mx
    while t * t >= x:
        if x % t == 0: return x % 1337
        t -= 1
return 9
```

Every `2n`-digit palindrome is determined by its first `n` digits, so mirroring `a` enumerates all of them, in decreasing order. The inner loop checks all possible larger factors; if `x` has an `n`-digit factor it finds one, and the cofactor is `n`-digit too because `t*t >= x` keeps it at most `t <= mx` while the digit count keeps it at least `10^(n-1)`. The first palindrome with a factor is therefore the largest palindromic product. Any `(2n-1)`-digit palindrome is smaller than every `2n`-digit one, and for `n >= 2` the answer lies in the `2n`-digit family; `n = 1` is the one-digit case, where 9 is the answer and the fallback returns it.

## Complexity

- **Time:** `O(10^(2n))` worst case - at most `9 * 10^(n-1)` candidate palindromes each tested against at most `9 * 10^(n-1)` divisors - but early termination makes it fast for `n <= 8`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: returns 9.
- `n = 2`: `99 x 91 = 9009`, and `9009 % 1337 = 987`.
- Modulo is applied only to the final answer; comparing residues would be wrong.
- A palindrome with several factor pairs: the inner loop finds some valid factor and stops.
- Factor exactly `mx`: allowed, and the cofactor remains `n`-digit.
- Products near `10^16` exceed 32-bit range, so use a 64-bit integer.
