You are given a decimal integer as a string `n`, possibly negative, and a single digit `x` between 1 and 9. Insert `x` at any position of the decimal representation - anywhere except to the left of a leading minus sign - so that the resulting number is as large as possible, and return it as a string. The length can reach $10^5$, so the number itself never needs to be converted to an integer.

The naive trap is to try every insertion position, build each candidate, and compare: that is $O(|n|^2)$ work and $O(|n|)$ memory per candidate. Comparing two candidates that share a prefix actually reveals a much simpler rule: only the first digit that differs from `x` in the right direction matters.

## The key observation

Suppose we insert `x` at position $p$ or at $p+1$, where the digit at $p$ is $d$. The two candidates agree up to position $p$; there, the first has `x` and the second has `d`. So the first is larger exactly when $x > d$, the second is larger exactly when $x < d$, and they are equal when $x = d$. This local comparison decides everything for positive numbers: walk past digits while $d \ge x$ and insert before the first digit with $d < x$ (or at the end).

For a negative number the objective flips: maximizing the value means minimizing the magnitude. The same comparison says to insert before the first digit with $d > x$, i.e. to walk past digits while $d \le x$, starting after the sign.

## Approach

The reference keeps an index `i` pointing at the insertion point:

1. If `n` starts with `-`, start `i` at 1 and advance while `i < len(n)` and the digit at `i` is at most `x`.
2. Otherwise start `i` at 0 and advance while `i < len(n)` and the digit at `i` is at least `x`.
3. Splice `str(x)` into `n` at `i`.

```text
i = 0
if n[0] == '-':
    i = 1
    while i < len(n) and digit(n[i]) <= x:
        i += 1
else:
    while i < len(n) and digit(n[i]) >= x:
        i += 1
return n[0:i] + str(x) + n[i:]
```

For a positive `n`, the exchange argument above shows that moving the insertion right across a digit $d$ never improves the result while $d \ge x$, and strictly improves it once $d < x$; hence the first such position is optimal. For a negative `n`, the sign is fixed and the digits form the magnitude; the same argument applied to the magnitude, with the inequality reversed because a smaller magnitude is a larger number, lands on the first position after the sign where $d > x$. Inserting at the end when no such digit exists covers the case where `x` is smallest.

## Complexity

- **Time:** $O(|n|)$ - one scan, plus $O(|n|)$ to build the result string.
- **Space:** $O(|n|)$ for the returned string.

## Edge cases

- Every digit equals `x`: every position gives the same value, and the scan inserts at the end.
- A negative number whose digits are all at most `x`: `x` is appended at the end, e.g. `-55` with `x = 9` becomes `-559`.
- `x` larger than every digit of a positive number: inserted at the front.
- `x` smaller than every digit of a positive number: inserted at the end.
- Single-digit inputs: the result is a two-digit string, and the sign is preserved for negatives.
