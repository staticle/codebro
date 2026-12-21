A number is a complete prime if every prefix (its first $k$ digits) and every suffix (its last $k$ digits) is prime. Enumerating all substrings with string slicing is wasteful, and checking substrings that are neither prefixes nor suffixes would answer the wrong question. The reference tests at most one prefix and one suffix per length, building each incrementally.

## The key observation

Each prefix is the previous prefix with one digit appended: $x \leftarrow 10x + d$. Each suffix is the previous suffix with a digit prepended: $x \leftarrow p \cdot d + x$ with $p$ the running power of ten. So one incremental value per length and one primality test per prefix and per suffix - about $2d$ tests instead of $O(d^2)$ substring checks.

## Approach

Convert `num` to digits. Walk left to right accumulating prefixes, testing primality after each digit; walk right to left accumulating suffixes with a multiplier, testing after each. Any failure returns false immediately.

```text
isPrime(x): x < 2 -> false; else no i in 2..sqrt(x) divides x
s = digits of num
x = 0
for c in s:            # prefixes
    x = x * 10 + c
    if not isPrime(x): return false
x, p = 0, 1
for c in reverse(s):   # suffixes
    x = p * c + x
    p *= 10
    if not isPrime(x): return false
return true
```

The left loop's $k$-th iteration holds exactly the first $k$ digits as an integer, and the right loop's $k$-th holds exactly the last $k$ digits, because each new digit is placed in front via the multiplier. Every prefix and every suffix is therefore tested exactly once. Since the definition requires all of them to be prime, returning false on the first failure is sound and returning true at the end is complete. Single-digit numbers are covered by both loops at $k = 1$, which matches the rule that a lone digit qualifies only if it is itself prime.

## Complexity

- **Time:** $O(d \sqrt{N})$ - trial division for at most $2d$ values up to $N = num$; with a short digit count this is tiny.
- **Space:** $O(d)$ for the digit string.

## Edge cases

- `num = 1`: the first prefix is 1, which is not prime, so the answer is false.
- Composites below 10 (4, 6, 8, 9) are false; the primes 2, 3, 5, 7 are true.
- A zero anywhere kills the number (`20`: prefix 20 is composite, suffix 0 is not prime).
- Classic two-digit members like 23, 37, 53, 73 pass both loops.
- Early exit: the first non-prime prefix or suffix decides the answer.