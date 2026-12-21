A positive integer $n$ starts on a board. On each of $10^9$ days, every number $x$ already present contributes all $i \in [1, n]$ with $x \bmod i = 1$, and those numbers are added permanently. Count the distinct numbers on the board at the end. Simulating a billion days, or even maintaining a growing set, is the obvious trap: the set saturates after a handful of steps, and its final shape can be read off directly.

## The key observation

Two facts pin the final set. First, 1 can never be added: $x \bmod 1 = 0$ for every $x$. Second, for every $x \ge 2$, $x \bmod (x-1) = 1$, so a number on the board always produces its predecessor. Starting from $n$, the chain $n \to n-1 \to \dots \to 2$ appears. Every added number is some $i \in [1, n]$, so nothing outside the range can ever appear. The final board is therefore exactly $\{2, 3, \dots, n\}$ for $n \ge 2$, which has $n - 1$ elements.

## Approach

The reference returns `max(1, n - 1)` - the special case $n = 1$ yields 1, since the board is just $\{1\}$ and no operation adds anything ($1 \bmod 1 = 0$).

```text
return max(1, n - 1)
```

The characterization is exact. 1 is never added, and it is present only when $n = 1$. Every $x$ with $2 \le x \le n$ appears: descending induction from $n$ uses $x \bmod (x-1) = 1$ for $x \ge 3$, and $2$ is already present for $n = 2$. So for $n \ge 2$ the final set is $\{2, \dots, n\}$ of size $n - 1$, and the number of days is irrelevant because the set stops changing after at most $n$ days.

## Complexity

- **Time:** $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: only 1 is ever on the board, answer 1.
- `n = 2`: the board stays $\{2\}$, answer 1.
- `n = 3`: 3 adds 2, answer 2.
- The $10^9$ days never matter - the set is saturated long before.
- All added values lie in `[1, n]`, which is what keeps the set finite.
