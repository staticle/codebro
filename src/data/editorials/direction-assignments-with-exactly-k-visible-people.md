Each person independently picks `'L'` or `'R'`, and the person at index `pos` sees exactly the people to their left who chose `'L'` plus the people to their right who chose `'R'`. You must count assignments where that viewer sees exactly $k$ people, modulo $10^9+7$, with $n$ up to $10^5$. Simulating assignments is impossible - there are $2^n$ of them - but the viewer's count decomposes into two independent sides, turning the problem into a sum of binomial coefficients.

## The key observation

Visibility depends only on other people's directions, never on the viewer's own choice. So an assignment is valid iff among the $l = pos$ people left of `pos` exactly $a$ chose `'L'`, among the $r = n - pos - 1$ people right of `pos` exactly $b = k - a$ chose `'R'`, and the viewer's own direction is free. Each side is an unconstrained choose: $\binom{l}{a}$ and $\binom{r}{b}$, times 2 for the viewer. Summing over all splits $a + b = k$ gives the answer.

## Approach

- Precompute factorials `f` and inverse factorials `g` modulo $10^9+7$ up to $10^5$; inverse factorials come from one modular exponentiation per index (Fermat's little theorem).
- Define `comb(n, k) = f[n] * g[k] * g[n-k]`.
- Loop `a` from 0 to `min(k, l)`; with `b = k - a`, skip when `b > r`, else add `2 * comb(l, a) * comb(r, b)` to the answer.

```text
precompute f[i] = i! mod M and g[i] = (i!)^{-1} mod M for i up to 1e5
comb(n, k) = f[n] * g[k] * g[n-k] mod M
l = pos; r = n - pos - 1
ans = 0
for a in 0..min(k, l):
    b = k - a
    if b <= r: ans = (ans + 2 * comb(l, a) * comb(r, b)) mod M
return ans
```

The decomposition is a bijection: every valid assignment determines uniquely which $a$ of the left people chose `'L'` and which $b$ of the right chose `'R'`, and conversely each such choice plus a viewer direction yields exactly one valid assignment - the viewer sees $a + b = k$ people by construction. Splits with `a > l` or `b > r` are empty choices, correctly excluded by the loop bounds and the `b <= r` check. Since $k \le n - 1 = l + r$, at least the boundary splits are considered, and the loop covers every feasible $(a, b)$.

## Complexity

- **Time:** `O(n)` - factorial precomputation plus a loop of length at most $\min(k, l) + 1 \le n$.
- **Space:** `O(n)` for the factorial tables.

## Edge cases

- `n = 1`, `pos = 0`, `k = 0`: nobody can be seen; both viewer directions count, answer 2.
- `k = 0` with many people: all left must be `'R'` and all right `'L'` - one combination times 2.
- `k = n - 1`: everyone must be visible; `a = l`, `b = r`, answer 2.
- `pos = 0` or `pos = n - 1`: one side is empty, and the corresponding binomial is 1.
- Products of two binomials times 2 overflow 32-bit integers - reduce modulo $10^9+7$ at every multiplication, as the reference does.
