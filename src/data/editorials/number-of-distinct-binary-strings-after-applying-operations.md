A binary string `s` can be transformed by flipping every character of any substring of length exactly `k`, any number of times. Count the distinct strings reachable, modulo $10^9+7$. Simulating operations or doing BFS over strings is hopeless: $|s|$ reaches $10^5$, so there are up to $2^{10^5}$ strings. The reference solution is a one-liner: $2^{|s|-k+1}$. The content of `s` does not matter at all.

## The key observation

Over $\mathbb{F}_2$, flipping a substring is XOR with a vector $v_i$ that has $1$s on positions $[i, i+k-1]$, for $i = 0, \dots, n-k$. Any sequence of operations XORs some subset of these vectors, so the reachable strings are exactly $s$ plus the linear span of the $v_i$.

Those vectors are linearly independent. Take any nonempty subset and let $i$ be the smallest index in it. Position $i$ is covered by $v_i$ and by no $v_j$ with $j > i$ (they all start later), so the XOR of the subset has a $1$ at position $i$ and cannot be the zero vector. Independence gives the span dimension $n-k+1$.

## Approach

There are $n-k+1$ independent flip vectors, so the span contains $2^{n-k+1}$ distinct strings, and adding $s$ shifts the whole span without merging any two elements. Compute $2^{n-k+1} \bmod (10^9+7)$ with fast exponentiation.

```text
MOD = 1_000_000_007
e = len(s) - k + 1
result = 1
base = 2
while e > 0:
    if e is odd:
        result = result * base mod MOD
    base = base * base mod MOD
    e = e / 2
return result
```

The invariant is that `result * base^e` equals the original $2^{n-k+1}$ modulo `MOD` at every step: squaring `base` doubles the exponent, and multiplying `result` consumes one bit of it. When `e` reaches zero, `result` is the answer.

## Complexity

- **Time:** $O(\log(n-k+1))$ with binary exponentiation.
- **Space:** $O(1)$.

## Edge cases

- `k = 1`: every single character can be flipped independently, so all $2^n$ strings are reachable.
- `k = n`: only the whole string can be flipped, giving the original and its complement - $2$ strings.
- `n = k = 1`: same as above, $2$.
- `k` close to `n`: the exponent is small, but the same code path handles it.
- Large exponent: apply the modulus at every multiplication to avoid overflow.
