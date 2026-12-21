Express $k \le 10^9$ as a sum of Fibonacci numbers (1, 1, 2, 3, 5, ...; the same number may be used repeatedly) with as few terms as possible.

The naive trap is unbounded coin change over every value up to $k$: a DP of size $10^9$ is far too big, and breadth-first search over sums is worse. The structure of the Fibonacci sequence is what makes the problem small.

## The key observation

Greedily subtracting the largest Fibonacci number not exceeding $k$ is optimal. Two facts combine: a representation can be normalized without increasing its term count - consecutive terms merge, $F_i + F_{i+1} = F_{i+2}$, removing one term, and repeated terms can be carried upward - until it reaches the unique Zeckendorf form (no repeated, no consecutive terms). The greedy algorithm builds exactly that canonical form, because the remainder after subtracting $F_i$ is less than $F_{i-1}$, so no consecutive term is ever chosen. Since normalization never increases the count, no representation beats the canonical one.

## Approach

First grow the pair $(a, b)$ until $b$ is the smallest Fibonacci number strictly greater than $k$. Then walk back down: whenever the current $b$ fits into the remaining $k$, subtract it and count one term; always step to the previous Fibonacci via $(a, b) \gets (b - a, a)$.

```text
a = b = 1
while b <= k:
    a, b = b, a + b
ans = 0
while k > 0:
    if k >= b:
        k -= b
        ans += 1
    a, b = b - a, a
return ans
```

Stepping down visits every Fibonacci number at most once, and a term is taken exactly when it fits, which is the greedy rule.

Invariant: at every step the pair $(a,b)$ is consecutive Fibonacci numbers and the answer so far plus the optimal count for the remaining $k$ equals the overall optimum. The greedy lemma above says taking $b$ whenever $b \le k$ is part of an optimal solution, so subtracting it preserves the invariant; skipping it when $b > k$ is forced, since all remaining Fibonacci numbers are even smaller. The loop ends at $k = 0$, where zero further terms are needed.

## Complexity

- Time: $O(\log k)$ - the number of Fibonacci numbers up to $k$ is logarithmic (about 45 for $10^9$), and each is visited a constant number of times.
- Space: $O(1)$ - two integers.

## Edge cases

- $k = 1$ - one term.
- $k$ itself Fibonacci - answer 1.
- Large $k$ such as $10^9$ - still a handful of terms.
- The duplicate 1 at the start of the sequence does not matter; either copy is the same value.
