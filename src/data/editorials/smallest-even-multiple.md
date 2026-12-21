Given a positive `n`, return the smallest positive integer divisible by both 2 and `n`. That number is $\operatorname{lcm}(2, n)$. The trap is returning $2n$ unconditionally: when `n` is even, `n` itself is already a multiple of 2, so doubling it overshoots. A second trap is forgetting that the result must be positive and a multiple of `n`, which rules out returning 0 or a constant 2.

## Approach

Since 2 is prime, $\gcd(2, n)$ is 2 when `n` is even and 1 otherwise. With $\operatorname{lcm}(a, b) = a \cdot b / \gcd(a, b)$, this collapses to `n` for even `n` and `2n` for odd `n`, so one parity check is enough.

```text
if n % 2 == 0: return n
return 2 * n
```

If `n` is even, `n` is a multiple of 2 (by assumption) and of `n` (trivially), and no positive integer smaller than `n` is a multiple of `n` - minimal. If `n` is odd, `2n` is a multiple of both, and any common multiple of 2 and `n` is a multiple of $\operatorname{lcm}(2, n) = 2n$ because $\gcd(2, n) = 1$ - minimal again. Both cases are the general lcm formula specialized to two values; no loop or factorization is needed, and for `n <= 150` even `2n` fits easily in an integer. No smaller common multiple can exist, because the least common multiple is by definition the smallest positive integer divisible by both numbers, and each case returns exactly that value.

## Complexity

- **Time:** $O(1)$ - one modulo and at most one multiplication.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: answer 2, the smallest positive even number.
- `n = 2`: answer 2, not 4.
- Even `n`: answer `n`, which may already be even.
- Odd `n`: answer `2n` (at most 300 for the given bound).
- `n = 150`: answer 150, the largest even input.
- The answer is never 0 or negative, since `n` is positive.
