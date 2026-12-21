Given an integer `n` no larger than $10^4$, decide whether it has exactly three positive divisors. Every $n > 1$ already has the divisors $1$ and $n$, so the question is really about what sits between them. The naive trap is to test a single proxy property - "is composite", "is a perfect square", "is prime" - because none of them alone answers the question: $8$ is composite but has four divisors, $16$ is a square with five, and $4$ has exactly three.

## The key observation

The divisors of $n$ pair up as $(d, n/d)$. Exactly three divisors means the list is just $\{1\}$, one middle pair, and $\{n\}$ - that is, exactly one divisor strictly between $1$ and $n$. That happens precisely when $n = p^2$ for a prime $p$, but with $n \le 10^4$ the reference does not need the characterization: it simply counts the interior divisors.

## Approach

Scan every $i$ from $2$ to $n-1$ and count how many divide $n$. For $n=4$ only $i=2$ divides, the count is $1$, so the answer is `true`. For $n=8$, both $2$ and $4$ divide, the count is $2$, so the answer is `false`. For prime $n$ nothing divides, the count is $0$, so the answer is `false`.

```text
count = 0
for i from 2 to n - 1:
    if n mod i == 0:
        count += 1
return count == 1
```

For $n \ge 2$ the positive divisors are exactly $\{1\}$, the interior divisors, and $\{n\}$, so the total is $2 + count$ and `count == 1` is equivalent to a total of three. For $n = 1$ the divisor set is just $\{1\}$; the loop body never runs, `count` stays $0$, and the answer is `false`. Hence the scan returns `true` exactly for the numbers with three divisors.

## Complexity

- **Time:** $O(n)$ - the loop tries every value below $n$. (Trial division up to $\sqrt{n}$ would be faster, but the constraint makes the simple scan sufficient.)
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: only one divisor, returns `false`.
- Prime `n`: two divisors, `false`.
- `n = 4`: the smallest true case.
- `n = 9`: true, with divisors $1, 3, 9$.
- `n = 8`: `false` - four divisors.
- A square of a composite, like $16 = 4^2$: five divisors, `false`.
