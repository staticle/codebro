Start with a single `A`; each step is either Copy All (copies the whole screen) or Paste (appends the buffer). Find the minimum number of operations to reach exactly `n` characters. The trap is searching sequences - a BFS over screen and buffer states grows exponentially - but the process has a multiplicative structure.

## The key observation

Once the screen has `m` characters, Copy All followed by `p-1` pastes turns it into `m*p` characters in `p` operations (one copy plus `p-1` pastes). Any optimal sequence is a product of such phases starting from 1, so the answer is the minimum over factorizations `n = f_1 * f_2 * ... * f_t` of `f_1 + ... + f_t`. Splitting a composite factor `a*b` into `a` and `b` never costs more, since `a + b <= a*b` for `a, b >= 2`; therefore the optimum is the sum of `n`'s prime factors with multiplicity.

## Approach

The reference computes `f(n) = min(n, min over divisors i of f(n/i) + i)` with memoization: `n` is the fallback (copy once, paste `n-1` times), and each divisor `i` is a possible multiplier of the last phase. The base is `f(1) = 0`. The loop only scans `i` up to the square root: every divisor pair has one member at most `sqrt(n)`, and the smallest prime factor of a composite `n` lies in that range, which is enough to attain the optimum.

```text
memo = {}
f(n):
    if n == 1: return 0
    if n in memo: return memo[n]
    ans = n
    for i = 2 while i * i <= n:
        if n % i == 0:
            ans = min(ans, f(n / i) + i)
    memo[n] = ans
    return ans
return f(n)
```

Consider an optimal sequence for `n` and its last Copy All. Afterwards only pastes are useful: another Copy All would reset the buffer without changing the screen, and a plain `A` press produces no more than a paste. So if the screen had `m` characters and the final size is `n`, then `n = m*i`, where `i` is the number of operations in the phase (one copy plus `i-1` pastes). The prefix costs at least `f(m)`, which is optimal by induction, so `f(n) <= f(n/i) + i` for every divisor `i`. Conversely each such choice is a realizable sequence, so minimizing over `i` is exact. The prime-factor form follows from the observation above.

## Complexity

- **Time:** `O(sqrt(n))` per distinct divisor state; with memoization at most one state per divisor of `n`, so `O(d(n) * sqrt(n))`, which is tiny for `n <= 1000` (direct trial division is `O(sqrt n)`).
- **Space:** `O(d(n))` for the memo and recursion.

## Edge cases

- `n = 1`: zero operations, handled by the base case.
- `n` prime: no divisor is found and the fallback returns `n`.
- `n = 2`: `2` (copy, paste).
- `n = 1000 = 2^3 * 5^3`: `6 + 15 = 21`.
- The fallback `ans = n` also covers the case where copying at size 1 and pasting is best.
- Trial division must start at 2; 1 is not a phase.
