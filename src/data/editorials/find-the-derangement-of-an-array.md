Count permutations of $1..n$ with no element left in its original position, modulo $10^9+7$, for $n$ up to $10^6$. Enumerating permutations is $O(n!)$ and even a memoized recursion over subsets is exponential. The other naive route, inclusion-exclusion $n!\sum (-1)^k/k!$, is correct but drags in factorials and modular inverses. The reference uses the standard two-term recurrence, computed bottom-up.

## Approach

Condition on where element $n$ goes. It cannot stay, so it has $n-1$ possible targets; fix one, say position $p$. Now split on where $p$ goes:

- If $p$ goes to position $n$, the two elements have swapped, and the remaining $n-2$ elements form an arbitrary derangement: $D(n-2)$ ways.
- If $p$ does not go to position $n$, then position $n$ is forbidden for $p$, exactly as position $p$ was forbidden for $p$ originally. Relabeling position $n$ as $p$'s slot gives a derangement of the $n-1$ remaining elements: $D(n-1)$ ways.

So $D(n) = (n-1)\bigl(D(n-1)+D(n-2)\bigr)$, with $D(0) = 1$ (the empty permutation) and $D(1) = 0$. The reference allocates an array, sets `f[0] = 1`, and fills `f[i]` for `i = 2..n`, taking the modulus at every step.

```text
MOD = 10^9 + 7
f[0] = 1
f[1] = 0
for i in 2 .. n:
    f[i] = ((i - 1) * (f[i-1] + f[i-2])) mod MOD
return f[n]
```

The case split is exhaustive and disjoint: every derangement has a unique image $p$ of $n$, and either $p$ maps back to $n$ or it does not. In the first case removing the swapped pair leaves a derangement of the rest. In the second, the bijection that treats position $n$ as $p$'s forbidden original position pairs each derangement with exactly one arrangement counted by $D(n-1)$. The base cases are direct, so induction on $n$ proves the recurrence. Reducing modulo after each multiplication preserves the result modulo $10^9+7$.

## Complexity

- **Time:** $O(n)$ - one constant-time recurrence step per value.
- **Space:** $O(n)$ for the array as written; only the last two values are ever read, so two variables would reduce this to $O(1)$.

## Edge cases

- $n = 1$: 0, the single element cannot move.
- $n = 2$: 1, the only derangement is the swap.
- $n = 3$: 2, as in the example.
- $n = 4$: 9.
- $n = 10^6$: the array is large but linear, and the modulus keeps every entry small.
- $n = 0$: the recurrence's base gives 1, though the constraints start at 1.
