Students sit in a fixed cyclic order and each consumes `chalk[i]` when called. Starting at student 0 with `k` pieces, return the first student who cannot pay and must replace the chalk. Since `k` can be $10^9$ while the class has up to $10^5$ students, simulating one student at a time is $O(k)$ steps - the naive trap. The constraint that matters is the strict inequality: a student replaces only when the remaining chalk is strictly less than what they need, checked before they use any.

## Approach

One full pass through the class always consumes the same total $S = \sum \text{chalk}$, and afterwards the process repeats with `k` reduced by $S$. Only `k mod S` matters:

1. Compute $S$ in 64-bit arithmetic - it can reach $10^{10}$.
2. Set `k = k mod S`.
3. Walk from student 0: if `k < chalk[i]`, return `i`; otherwise subtract `chalk[i]` and continue.

After step 2 we have `k < S`, so the walk must reach a student who cannot pay before completing one cycle; the loop is guaranteed to return.

```text
chalkReplacer(chalk, k):
    S = sum(chalk)
    k = k mod S
    i = 0
    while true:
        if k < chalk[i]:
            return i
        k -= chalk[i]
        i += 1
```

After each complete cycle the next student is again 0 and the only change is that `k` dropped by exactly $S$, so removing whole cycles with the modulo cannot change the outcome. Within the reduced cycle the walk subtracts chalk only from students who can pay (`k >= chalk[i]`) and returns the first `i` with `k < chalk[i]`, which is exactly the rule the real process follows. Because `k < S`, such an `i` exists.

## Complexity

- **Time:** $O(n)$ - one pass to sum, one partial pass.
- **Space:** $O(1)$ - a running sum and an index.

## Edge cases

- `k` is a multiple of $S$: `k` becomes 0 and student 0 replaces, since chalk values are positive.
- `n = 1`: student 0 always replaces eventually.
- `k < chalk[0]`: student 0 replaces immediately.
- All chalk values equal to `c`: the answer is `(k mod (n * c)) // c`.
- Very large `k` and $S$: 64-bit arithmetic avoids overflow.
