Starting at $(0,0)$ you must reach `(row, column)` using only `H` (right) and `V` (down), and among all instruction strings that do, return the $k$-th lexicographically smallest ($k$ is 1-indexed). With up to 15 of each move, $\binom{30}{15}$ is about 155 million strings - generating and sorting them is the naive trap; the structure of the ordering lets us pick characters one at a time.

## The key observation

Lexicographic order groups by first character: every string beginning with `H` comes before every string beginning with `V`. If $h$ `H`s and $v$ `V`s remain, the number of strings beginning with `H` is the number of ways to arrange the rest: $\binom{h+v-1}{h-1}$. That single binomial decides the next character.

## Approach

1. Let $h$ = column and $v$ = row be the remaining moves.
2. Repeat $h+v$ times.
3. If $h = 0$, append `V`.
4. Otherwise compute $x = \binom{h+v-1}{h-1}$, the size of the `H` block. If $k \le x$, append `H` and decrement $h$; otherwise append `V`, decrement $v$, and subtract $x$ from $k$ - the whole `H` block is skipped.
5. Join the characters.

```text
h = column, v = row, ans = []
for _ in 0 .. h+v-1:
    if h == 0:
        ans.append('V')
    else:
        x = comb(h + v - 1, h - 1)
        if k > x:
            ans.append('V'); v -= 1; k -= x
        else:
            ans.append('H'); h -= 1
return join(ans)
```

Invariant: at the start of each iteration, the remaining suffixes number at least $k$ in lexicographic order, and the $k$-th of them is the answer's continuation. The `H` block has exactly $x$ members, all preceding every `V` suffix; if $k \le x$ the target lies in that block and fixing `H` preserves its rank, while if $k > x$ it lies later, and skipping $x$ strings leaves rank $k-x$ among the `V` suffixes. Each step keeps the invariant, so the final string is the $k$-th smallest.

## Complexity

- **Time:** $O(h+v)$ binomial evaluations; with precomputed binomials or `math.comb` on small numbers each is effectively constant, and there are at most 30 steps.
- **Space:** $O(h+v)$ for the result.

## Edge cases

- $k = 1$: all `H`s come first, then all `V`s.
- $k = \binom{h+v}{h}$ (the maximum): the `V` block is chosen whenever $h > 0$, producing the lexicographically largest string.
- $h = 0$ (no columns): only `V`s remain.
- $v = 0$: the `H` block always contains $k$, so all remaining characters are `H`.
- $k$ never exceeds the number of remaining strings, by the problem's guarantee, so the subtraction stays positive.
