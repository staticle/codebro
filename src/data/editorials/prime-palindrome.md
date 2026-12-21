We need the smallest integer at least `n` that is both a palindrome and prime. The tempting loop just tests every candidate with a string reversal and trial division. It is correct but can crawl through tens of millions of values, and it hides a fact worth knowing: every even-length palindrome is divisible by 11, so the only prime with an even number of digits is 11 itself. Since `n <= 10^8`, the entire eight-digit block contains no prime palindromes and can be skipped with one jump.

## Approach

Write two helpers: `reverse(x)` builds the decimal reversal with arithmetic, and `is_prime(x)` trial-divides by every `v` with `v * v <= x` (checking `x < 2` first, since 1 is not prime).

Then scan upward. For each candidate, check `reverse(n) == n` first and only then `is_prime(n)` - the short-circuit means the expensive test runs only on palindromes. If both hold, return it. Before incrementing, if `10^7 < n < 10^8`, set `n = 10^8`: every number in that interval that is a palindrome has eight digits, hence is composite, so none can be the answer. The statement guarantees an answer in `[2, 2 * 10^8]`, so the loop terminates.

```text
is_prime(x):
    if x < 2: return false
    v = 2
    while v * v <= x:
        if x % v == 0: return false
        v += 1
    return true

reverse(x):
    r = 0
    while x > 0:
        r = r * 10 + x % 10
        x //= 10
    return r

while true:
    if reverse(n) == n and is_prime(n): return n
    if 10^7 < n < 10^8: n = 10^8
    n += 1
```

The scan tests candidates in increasing order, so the first one that passes is by definition the smallest valid answer. The palindrome test is exact: reversing the digits and comparing is the definition. Trial division is exact because a composite `x` has a factor at most `sqrt(x)`, so checking every `v` up to that bound finds it; if none divides, `x` is prime. The jump is safe because an even-length palindrome `p > 11` is divisible by 11 - the alternating digit sum is zero - so it cannot be prime; skipping to `10^8` (itself not a palindrome) loses no candidate.

## Complexity

- **Time:** `O(P * sqrt(A))` in the worst case, where `P` is the number of palindromes scanned and `A` the answer; the palindrome check costs `O(digits)` and primality runs only on palindromes. The 11-jump removes the densest useless block.
- **Space:** `O(1)` - only a few integer variables.

## Edge cases

- `n = 1`: returns 2, the smallest prime.
- `n = 6`: returns 7.
- `n = 8`: returns 11 - an even-length palindrome that is prime, the one exception to the 11 rule.
- `n = 11`: already valid, returns 11.
- `n = 13`: returns 101.
- `n` inside the eight-digit range: jumps straight to nine digits.
- `n` already a prime palindrome: returned unchanged.
