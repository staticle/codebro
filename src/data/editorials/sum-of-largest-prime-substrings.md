Given a digit string of length at most 10, consider every substring as a decimal number (leading zeros ignored), keep the distinct primes among them, and sum the three largest - or all of them if fewer than three, or 0 if none. With at most 55 substrings, enumeration is the intended solution; the naive traps are failing to deduplicate (the same prime can come from `"12"` and `"012"`), and using 32-bit integers - a 10-digit substring can exceed `2^31`.

## The key observation

There are only `n(n+1)/2` substrings, so brute force is fine. Building each number with Horner's rule, `x = 10 x + digit`, automatically ignores leading zeros, and primality is decided by trial division up to `sqrt(x) <= 10^5`.

## Approach

Use a set of prime values. For each starting index, reset `x = 0` and extend the end index, updating `x` and inserting it when prime. Then sort the set and sum its last three entries. The reference uses 64-bit integers (`long long`, `int64`, `long`) where the language makes the choice; Python integers are arbitrary precision, and JavaScript numbers are exact below `2^53`.

```text
primes = set()
for i in 0 .. n-1:
    x = 0
    for j in i .. n-1:
        x = 10*x + int(s[j])
        if is_prime(x):
            primes.add(x)

vals = sorted(primes)
return sum(vals[max(0, len(vals)-3) ..])

is_prime(x):
    if x < 2: return false
    for d in 2 .. floor(sqrt(x)):
        if x % d == 0: return false
    return true
```

Every substring is enumerated exactly once (by its start and end), and `x` after the inner loop body is exactly the numeric value of `s[i..j]` with leading zeros ignored - that is Horner's rule. The set stores each value once regardless of how many substrings produce it. Sorting a finite set of primes and summing the last three (or all, when shorter, or nothing, when empty) is exactly the requested sum.

## Complexity

- **Time:** `O(n^2 * sqrt(M))`, where `M < 10^n` is the largest substring value - at most 55 primality tests, each up to `10^5` trial divisors.
- **Space:** `O(n^2)` for the set of primes.

## Edge cases

- No primes (`"0"`, `"1"`, `"4"`, `"8"`, `"10"`): returns 0.
- Fewer than three primes (`"111"` yields only 11): all are summed.
- Leading zeros: `"012"` and `"12"` add the same 12.
- Single-digit input: returns the digit if it is 2, 3, 5 or 7, else 0.
- The same prime from many substrings: counted once.
- Ten-digit values: need 64-bit-safe arithmetic.
