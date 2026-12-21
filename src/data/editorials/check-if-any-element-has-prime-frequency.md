We need to report whether any value in `nums` occurs a prime number of times, with `n` at most 100 and values at most 100. The whole problem is two small steps: count frequencies, then test each frequency for primality. There is no trap in the constraints — a sieve would be overkill for numbers up to 100, and the only genuine slip is treating a frequency of 1 as prime.

## Approach

Walk the array once with a counter map from value to frequency. For each frequency, run trial division: numbers below 2 are not prime, and otherwise it suffices to check that no integer from 2 up to the integer square root divides the frequency. Return true as soon as one frequency passes, which is exactly the `any` in the reference.

```text
cnt = {}
for x in nums:
    cnt[x] += 1
for f in cnt.values():
    if f < 2: continue
    prime = true
    for d in 2..isqrt(f):
        if f % d == 0:
            prime = false
            break
    if prime: return true
return false
```

Correctness rests on the standard fact that a number `f >= 2` is prime if and only if it has no divisor in `[2, isqrt(f)]`: any composite `f = a * b` has a factor with `a <= sqrt(f)`, so testing up to the square root cannot miss a factor, and testing only candidates that are not themselves prime-composite is unnecessary because the first divisor found, prime or not, already proves compositeness. Frequencies partition the array, so every value that occurs is represented exactly once in the counter, and `any` short-circuits on the first prime hit.

## Complexity

- **Time:** `O(n)` to count plus `O(sum of sqrt(f))` over the distinct values, which is bounded by `O(n * sqrt(n))` at these sizes.
- **Space:** `O(d)` for the frequency map, `d` distinct values.

## Edge cases

- Every frequency is 1, as in `[1,2,3,4,5]`: no prime, return false.
- Frequencies 3 and 2, as in `[2,2,2,4,4]`: 2 is prime, return true.
- `n = 1`: the single element has frequency 1, which is not prime, return false.
- Frequency exactly 2: prime; the `f < 2` guard excludes only 0 and 1.
- A perfect square frequency like 4: the divisor 2 is found at the boundary of the loop.
- Value 0 is a normal element; nothing about the range makes it special.